package com.ecommerce.productservice.crawler;

import org.springframework.stereotype.Component;

import java.net.URI;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;

/**
 * Deterministic pre-crawl Policy Guardrail (Workflow-First real-data architecture):
 * 1. ToS-prohibited domain blocklist + private/loopback SSRF guard
 * 2. Daily page budget counter (auto-resets per UTC day)
 * 3. Scraped content quality filter (rejects empty / 403 / captcha / login / cookie-only pages)
 * 4. Binary Magic Bytes check for image responses
 */
@Component
public class ScrapePolicyGuard {

    public static final int DAILY_PAGE_BUDGET = 250;

    private static final Set<String> TOS_BLOCKED_DOMAINS = Set.of(
            "facebook.com",
            "instagram.com",
            "linkedin.com",
            "twitter.com",
            "x.com",
            "tiktok.com"
    );

    private final AtomicReference<LocalDate> budgetDate = new AtomicReference<>(LocalDate.now());
    private final AtomicInteger usedToday = new AtomicInteger(0);

    public URI validateUrlAndConsumeBudget(String rawUrl) {
        if (rawUrl == null || rawUrl.isBlank()) {
            throw new IllegalArgumentException("POLICY_REJECT_EMPTY_URL");
        }
        URI uri;
        try {
            uri = URI.create(rawUrl.trim());
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("POLICY_REJECT_INVALID_URL: " + rawUrl);
        }
        String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase(Locale.ROOT);
        if (!scheme.equals("http") && !scheme.equals("https")) {
            throw new IllegalArgumentException("POLICY_REJECT_PROTOCOL: " + scheme);
        }
        String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase(Locale.ROOT);
        if (host.isBlank()
                || host.equals("localhost")
                || host.startsWith("127.")
                || host.startsWith("10.")
                || host.startsWith("192.168.")
                || host.startsWith("169.254.")
                || host.equals("0.0.0.0")) {
            throw new IllegalArgumentException("POLICY_REJECT_PRIVATE_HOST: " + host);
        }
        for (String blocked : TOS_BLOCKED_DOMAINS) {
            if (host.equals(blocked) || host.endsWith("." + blocked)) {
                throw new IllegalArgumentException("POLICY_REJECT_TOS_BLOCKED: " + host);
            }
        }
        if (host.endsWith(".gov") || host.endsWith(".mil")) {
            throw new IllegalArgumentException("POLICY_REVIEW_REQUIRED_SENSITIVE_DOMAIN: " + host);
        }
        LocalDate today = LocalDate.now();
        if (!today.equals(budgetDate.get())) {
            budgetDate.set(today);
            usedToday.set(0);
        }
        if (usedToday.incrementAndGet() > DAILY_PAGE_BUDGET) {
            throw new IllegalStateException("POLICY_BUDGET_EXCEEDED: daily limit " + DAILY_PAGE_BUDGET + " reached");
        }
        return uri;
    }

    public String validateScrapedText(String rawText) {
        if (rawText == null) {
            return "EMPTY_CONTENT";
        }
        String cleaned = rawText.replaceAll("\\s+", " ").trim();
        if (cleaned.length() < 50) {
            return "EMPTY_OR_TOO_SHORT";
        }
        String lower = cleaned.toLowerCase(Locale.ROOT);
        if (lower.contains("403 forbidden")
                || lower.contains("access denied")
                || lower.contains("verify you are human")
                || lower.contains("captcha")) {
            return "BOT_CHALLENGE_OR_FORBIDDEN";
        }
        if (lower.contains("sign in to continue") || lower.contains("login required")) {
            return "LOGIN_WALL";
        }
        if (cleaned.length() < 500
                && (lower.contains("cookie") || lower.contains("consent") || lower.contains("gdpr"))) {
            return "COOKIE_CONSENT_ONLY";
        }
        return null;
    }

    public boolean hasValidImageMagicBytes(byte[] header) {
        if (header == null || header.length < 12) {
            return false;
        }
        // JPEG: FF D8 FF
        if ((header[0] & 0xFF) == 0xFF && (header[1] & 0xFF) == 0xD8 && (header[2] & 0xFF) == 0xFF) {
            return true;
        }
        // PNG: 89 50 4E 47
        if ((header[0] & 0xFF) == 0x89 && header[1] == 0x50 && header[2] == 0x4E && header[3] == 0x47) {
            return true;
        }
        // WebP: RIFF....WEBP
        if (header[0] == 'R' && header[1] == 'I' && header[2] == 'F' && header[3] == 'F'
                && header[8] == 'W' && header[9] == 'E' && header[10] == 'B' && header[11] == 'P') {
            return true;
        }
        // GIF: GIF
        return header[0] == 'G' && header[1] == 'I' && header[2] == 'F';
    }

    public int getRemainingBudget() {
        return Math.max(0, DAILY_PAGE_BUDGET - usedToday.get());
    }

    public List<String> getBlockedDomains() {
        return TOS_BLOCKED_DOMAINS.stream().sorted().toList();
    }
}
