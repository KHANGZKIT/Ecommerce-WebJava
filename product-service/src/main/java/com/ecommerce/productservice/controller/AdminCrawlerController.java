package com.ecommerce.productservice.controller;

import com.ecommerce.productservice.crawler.CrawlContracts;
import com.ecommerce.productservice.crawler.ProductCrawlerService;
import com.ecommerce.productservice.crawler.ScrapePolicyGuard;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/products/admin/crawl")
@RequiredArgsConstructor
public class AdminCrawlerController {

    private final ProductCrawlerService crawlerService;
    private final ScrapePolicyGuard policyGuard;

    @PostMapping
    public ResponseEntity<CrawlContracts.CrawlBatchResponse> crawlUrls(
            @RequestHeader(value = "X-User-Role", required = false) String userRole,
            @Valid @RequestBody CrawlContracts.CrawlRequest request) {
        if (userRole != null && !"ADMIN".equalsIgnoreCase(userRole) && !"ROLE_ADMIN".equalsIgnoreCase(userRole)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin role required to invoke product crawler");
        }
        return ResponseEntity.ok(crawlerService.crawlAndImport(request));
    }

    @GetMapping("/policy")
    public ResponseEntity<Map<String, Object>> getPolicyStatus() {
        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("engine", "JSoup 1.18.3 (Java Real-Data Crawler)");
        resp.put("dailyPageBudget", ScrapePolicyGuard.DAILY_PAGE_BUDGET);
        resp.put("remainingDailyBudget", policyGuard.getRemainingBudget());
        resp.put("blockedDomains", policyGuard.getBlockedDomains());
        resp.put("enforcesMagicBytes", true);
        resp.put("enforcesQuoteFirstGrounding", true);
        return ResponseEntity.ok(resp);
    }
}
