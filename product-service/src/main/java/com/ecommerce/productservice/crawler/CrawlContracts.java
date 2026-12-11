package com.ecommerce.productservice.crawler;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public class CrawlContracts {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CrawlRequest {
        @NotEmpty(message = "At least one URL is required")
        @Size(max = 20, message = "Maximum 20 URLs per batch")
        private List<String> urls;

        private Long defaultCategoryId = 12L;
        private Integer defaultStockQuantity = 20;
        private boolean dryRun = true;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CrawledItemDto {
        private String sku;
        private String name;
        private String description;
        private BigDecimal price;
        private Long categoryId;
        private String imageUrl;
        private boolean imageMagicBytesVerified;
        private String sourceUrl;
        private String evidenceSnippet;
        private Instant fetchedAt;
        private List<String> missingEvidence;
        private boolean persisted;
        private Long productId;
        private String status;
        private String reason;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CrawlBatchResponse {
        private boolean dryRun;
        private int totalRequested;
        private int validatedCount;
        private int persistedCount;
        private int rejectedCount;
        private int remainingDailyBudget;
        private List<CrawledItemDto> items;
    }
}
