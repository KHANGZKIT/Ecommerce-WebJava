package com.ecommerce.productservice.crawler;

import com.ecommerce.productservice.model.Category;
import com.ecommerce.productservice.model.Product;
import com.ecommerce.productservice.repository.CategoryRepository;
import com.ecommerce.productservice.repository.ProductRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jsoup.Connection;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;

/**
 * Java JSoup Real-Data Product Crawler Service embedded in product-service.
 * Extracts structured JSON-LD / OpenGraph / semantic HTML product metadata,
 * enforces ScrapePolicyGuard + Quote-First Grounding + Explicit Abstention,
 * and upserts idempotently by deterministic SKU.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ProductCrawlerService {

    private static final String USER_AGENT = "TECHGEAR-JSoupCrawler/1.0 (+https://techgear.vn)";

    private final ScrapePolicyGuard policyGuard;
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ObjectMapper objectMapper;

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public CrawlContracts.CrawlBatchResponse crawlAndImport(CrawlContracts.CrawlRequest request) {
        List<CrawlContracts.CrawledItemDto> results = new ArrayList<>();
        int validated = 0;
        int persisted = 0;
        int rejected = 0;

        for (String rawUrl : request.getUrls()) {
            try {
                URI uri = policyGuard.validateUrlAndConsumeBudget(rawUrl);
                CrawlContracts.CrawledItemDto item = crawlSingleUrl(
                        uri.toString(),
                        request.getDefaultCategoryId() != null ? request.getDefaultCategoryId() : 12L,
                        request.getDefaultStockQuantity() != null ? request.getDefaultStockQuantity() : 20,
                        request.isDryRun()
                );
                results.add(item);
                if ("VALIDATED".equals(item.getStatus()) || "UPSERTED".equals(item.getStatus())) {
                    validated++;
                } else {
                    rejected++;
                }
                if (item.isPersisted()) {
                    persisted++;
                }
            } catch (Exception ex) {
                rejected++;
                log.warn("Crawler rejected URL {}: {}", rawUrl, ex.getMessage());
                results.add(CrawlContracts.CrawledItemDto.builder()
                        .sourceUrl(rawUrl)
                        .fetchedAt(Instant.now())
                        .status("REJECTED")
                        .reason(ex.getMessage())
                        .missingEvidence(List.of("POLICY_OR_NETWORK_ERROR"))
                        .build());
            }
        }

        return CrawlContracts.CrawlBatchResponse.builder()
                .dryRun(request.isDryRun())
                .totalRequested(request.getUrls().size())
                .validatedCount(validated)
                .persistedCount(persisted)
                .rejectedCount(rejected)
                .remainingDailyBudget(policyGuard.getRemainingBudget())
                .items(results)
                .build();
    }

    private CrawlContracts.CrawledItemDto crawlSingleUrl(
            String url,
            Long defaultCategoryId,
            int defaultStock,
            boolean dryRun
    ) throws Exception {
        Document doc = Jsoup.connect(url)
                .userAgent(USER_AGENT)
                .timeout(12_000)
                .followRedirects(true)
                .maxBodySize(3 * 1024 * 1024)
                .get();

        String qualityError = policyGuard.validateScrapedText(doc.body() != null ? doc.body().text() : "");
        if (qualityError != null) {
            return CrawlContracts.CrawledItemDto.builder()
                    .sourceUrl(url)
                    .fetchedAt(Instant.now())
                    .status("REJECTED")
                    .reason(qualityError)
                    .missingEvidence(List.of("MISSING_EVIDENCE:page_content"))
                    .build();
        }

        JsonNode ldProduct = extractJsonLdProduct(doc);
        String name = firstNonBlank(
                textField(ldProduct, "name"),
                metaContent(doc, "meta[property=og:title]"),
                firstElementText(doc, "h1"),
                doc.title()
        );
        if (name != null && name.length() > 195) {
            name = name.substring(0, 195).trim();
        }

        String description = firstNonBlank(
                textField(ldProduct, "description"),
                metaContent(doc, "meta[property=og:description]"),
                metaContent(doc, "meta[name=description]")
        );
        if (description != null && description.length() > 1900) {
            description = description.substring(0, 1900).trim();
        }

        BigDecimal price = extractPrice(ldProduct, doc);
        String imageUrl = firstNonBlank(
                extractLdImage(ldProduct),
                metaContent(doc, "meta[property=og:image]")
        );

        boolean imageVerified = false;
        if (imageUrl != null && imageUrl.startsWith("http")) {
            imageVerified = verifyRemoteImageMagicBytes(imageUrl);
            if (!imageVerified) {
                imageUrl = null;
            }
        }

        List<String> missing = new ArrayList<>();
        if (name == null || name.length() < 4) missing.add("MISSING_EVIDENCE:name");
        if (description == null || description.length() < 20) missing.add("MISSING_EVIDENCE:description");
        if (price == null) missing.add("MISSING_EVIDENCE:price");
        if (imageUrl == null) missing.add("MISSING_EVIDENCE:imageUrl");

        String sku = "JSOUP-" + sha256Prefix(url, 10);
        Long categoryId = inferCategoryId(name != null ? name : "", defaultCategoryId);
        String snippet = ((name != null ? name : "") + " | " + (description != null ? description : "")).trim();
        if (snippet.length() > 300) snippet = snippet.substring(0, 300);

        boolean readyToPersist = name != null && name.length() >= 4 && price != null;
        if (!readyToPersist) {
            return CrawlContracts.CrawledItemDto.builder()
                    .sku(sku)
                    .name(name)
                    .description(description)
                    .price(price)
                    .categoryId(categoryId)
                    .imageUrl(imageUrl)
                    .imageMagicBytesVerified(imageVerified)
                    .sourceUrl(url)
                    .evidenceSnippet(snippet)
                    .fetchedAt(Instant.now())
                    .missingEvidence(missing)
                    .persisted(false)
                    .status("INCOMPLETE")
                    .reason("Required real-data fields missing (name or price)")
                    .build();
        }

        boolean persisted = false;
        Long productId = null;
        if (!dryRun) {
            Category category = categoryRepository.findById(categoryId)
                    .or(() -> categoryRepository.findById(defaultCategoryId))
                    .orElseThrow(() -> new IllegalStateException("Category not found: " + categoryId));

            Product entity = productRepository.findBySkuAndActiveTrue(sku).orElse(null);
            if (entity == null) {
                entity = Product.builder()
                        .sku(sku)
                        .name(name)
                        .description(description)
                        .price(price)
                        .stockQuantity(defaultStock)
                        .imageUrl(imageUrl)
                        .category(category)
                        .active(true)
                        .build();
            } else {
                entity.setName(name);
                if (description != null) entity.setDescription(description);
                entity.setPrice(price);
                if (imageUrl != null) entity.setImageUrl(imageUrl);
                entity.setCategory(category);
                entity.setActive(true);
            }
            Product saved = productRepository.save(entity);
            productId = saved.getId();
            persisted = true;
        }

        return CrawlContracts.CrawledItemDto.builder()
                .sku(sku)
                .name(name)
                .description(description)
                .price(price)
                .categoryId(categoryId)
                .imageUrl(imageUrl)
                .imageMagicBytesVerified(imageVerified)
                .sourceUrl(url)
                .evidenceSnippet(snippet)
                .fetchedAt(Instant.now())
                .missingEvidence(missing)
                .persisted(persisted)
                .productId(productId)
                .status(persisted ? "UPSERTED" : "VALIDATED")
                .build();
    }

    private boolean verifyRemoteImageMagicBytes(String imageUrl) {
        try {
            Connection.Response resp = Jsoup.connect(imageUrl)
                    .userAgent(USER_AGENT)
                    .ignoreContentType(true)
                    .timeout(8_000)
                    .maxBodySize(1024 * 64) // only inspect header bytes
                    .execute();
            return resp.statusCode() >= 200 && resp.statusCode() < 300
                    && policyGuard.hasValidImageMagicBytes(resp.bodyAsBytes());
        } catch (Exception ex) {
            log.debug("Image magic-bytes check failed for {}: {}", imageUrl, ex.getMessage());
            return false;
        }
    }

    private JsonNode extractJsonLdProduct(Document doc) {
        for (Element script : doc.select("script[type=application/ld+json]")) {
            try {
                JsonNode root = objectMapper.readTree(script.data());
                JsonNode found = findProductNode(root);
                if (found != null) return found;
            } catch (Exception ignored) {
            }
        }
        return null;
    }

    private JsonNode findProductNode(JsonNode node) {
        if (node == null) return null;
        if (node.isArray()) {
            for (JsonNode child : node) {
                JsonNode hit = findProductNode(child);
                if (hit != null) return hit;
            }
            return null;
        }
        if (node.isObject()) {
            JsonNode type = node.get("@type");
            if (type != null && type.asText("").equalsIgnoreCase("Product")) {
                return node;
            }
            if (node.has("@graph")) {
                return findProductNode(node.get("@graph"));
            }
        }
        return null;
    }

    private BigDecimal extractPrice(JsonNode ldProduct, Document doc) {
        String raw = null;
        if (ldProduct != null && ldProduct.has("offers")) {
            JsonNode offers = ldProduct.get("offers");
            JsonNode first = offers.isArray() && !offers.isEmpty() ? offers.get(0) : offers;
            if (first != null && first.has("price")) {
                raw = first.get("price").asText();
            }
        }
        if (raw == null) {
            raw = firstNonBlank(
                    metaContent(doc, "meta[property=product:price:amount]"),
                    metaContent(doc, "[itemprop=price]"),
                    firstElementText(doc, "[itemprop=price]")
            );
        }
        if (raw == null) return null;
        String digits = raw.replaceAll("[^0-9]", "");
        if (digits.isEmpty()) return null;
        try {
            BigDecimal val = new BigDecimal(digits);
            if (val.compareTo(BigDecimal.valueOf(10_000)) >= 0
                    && val.compareTo(BigDecimal.valueOf(500_000_000)) <= 0) {
                return val;
            }
        } catch (NumberFormatException ignored) {
        }
        return null;
    }

    private String extractLdImage(JsonNode ldProduct) {
        if (ldProduct == null || !ldProduct.has("image")) return null;
        JsonNode img = ldProduct.get("image");
        if (img.isTextual()) return img.asText();
        if (img.isArray() && !img.isEmpty()) {
            JsonNode first = img.get(0);
            return first.isTextual() ? first.asText() : textField(first, "url");
        }
        return textField(img, "url");
    }

    private Long inferCategoryId(String name, Long fallbackId) {
        String n = name.toLowerCase(Locale.ROOT);
        if (n.contains("laptop") || n.contains("macbook") || n.contains("thinkpad")) return 1L;
        if (n.contains("iphone") || n.contains("samsung galaxy") || n.contains("điện thoại")) return 13L;
        if (n.contains("tai nghe") || n.contains("airpods") || n.contains("headphone")) return 10L;
        if (n.contains("màn hình") || n.contains("monitor") || n.contains("ultrasharp")) return 11L;
        if (n.contains("bàn phím") || n.contains("keyboard") || n.contains("keychron")) return 8L;
        if (n.contains("chuột") || n.contains("mouse") || n.contains("deathadder")) return 9L;
        if (n.contains("ipad") || n.contains("tablet") || n.contains("máy tính bảng")) return 14L;
        if (n.contains("đồng hồ") || n.contains("watch")) return 15L;
        if (n.contains("desktop") || n.contains("máy tính để bàn") || n.contains("mac mini")) return 16L;
        return fallbackId;
    }

    private static String textField(JsonNode node, String field) {
        return (node != null && node.has(field) && node.get(field).isTextual())
                ? node.get(field).asText().trim()
                : null;
    }

    private static String metaContent(Document doc, String cssQuery) {
        Element el = doc.selectFirst(cssQuery);
        return el != null ? el.attr("content").trim() : null;
    }

    private static String firstElementText(Document doc, String cssQuery) {
        Element el = doc.selectFirst(cssQuery);
        return el != null ? el.text().trim() : null;
    }

    private static String firstNonBlank(String... values) {
        for (String v : values) {
            if (v != null && !v.isBlank()) return v.replaceAll("\\s+", " ").trim();
        }
        return null;
    }

    private static String sha256Prefix(String input, int length) throws Exception {
        byte[] hash = MessageDigest.getInstance("SHA-256")
                .digest(input.getBytes(StandardCharsets.UTF_8));
        return HexFormat.of().withUpperCase().formatHex(hash).substring(0, length);
    }
}
