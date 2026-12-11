"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X, ChevronLeft, ChevronRight } from "lucide-react";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { ProductCard } from "@/components/product/ProductCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import {
  EmptyState,
  ErrorState,
  ProductGridSkeleton,
} from "@/components/ui/FeedbackStates";
import { searchProductsApi } from "@/lib/api/catalog";
import { Page, ProductDto } from "@/types/catalog";
import { ApiError } from "@/lib/api/client";

const PAGE_SIZE = 20;

const QUICK_SEARCH_TAGS = [
  "RTX 5080",
  "ASUS ROG",
  "Acer Predator",
  "MacBook",
  "iPhone",
  "Màn hình OLED",
];

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawKeyword = searchParams.get("keyword") || searchParams.get("q") || "";
  const keyword = rawKeyword.trim();

  const rawPage = searchParams.get("page");
  const pageParam = Math.max(1, parseInt(rawPage || "1", 10) || 1);
  const backendPage = pageParam - 1;

  const [inputVal, setInputVal] = useState<string>(rawKeyword);
  const [pageData, setPageData] = useState<Page<ProductDto> | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setInputVal(rawKeyword);
  }, [rawKeyword]);

  const executeSearch = useCallback(
    async (targetKeyword: string, targetPage: number) => {
      if (!targetKeyword) {
        setPageData(null);
        setIsLoading(false);
        setError(null);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await searchProductsApi(targetKeyword, {
          page: targetPage,
          size: PAGE_SIZE,
        });
        setPageData(data);
      } catch (err: unknown) {
        const msg =
          err instanceof ApiError
            ? err.message
            : err instanceof Error
            ? err.message
            : "Không thể truy vấn kết quả tìm kiếm.";
        setError(msg);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (keyword) {
      executeSearch(keyword, backendPage);
    } else {
      setPageData(null);
      setIsLoading(false);
      setError(null);
    }
  }, [keyword, backendPage, executeSearch]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputVal.trim();
    if (trimmed) {
      router.push(`/search?keyword=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/search");
    }
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(newPage));
    if (keyword) params.set("keyword", keyword);
    router.push(`/search?${params.toString()}`);
  };

  return (
    <div className="space-y-4">
      <Breadcrumbs
        items={[{ label: "Tìm kiếm", href: "/search", isCurrent: true }]}
      />

      {/* GearVN Search Card */}
      <section className="rounded-[8px] bg-white border border-[#E5E5E5] p-5 sm:p-6">
        <h1 className="font-display text-lg sm:text-xl font-extrabold text-[#1A1A1A] mb-3.5">
          Tìm kiếm sản phẩm TechGear
        </h1>
        <form onSubmit={handleSearchSubmit} className="max-w-2xl">
          <div className="flex items-center rounded-[6px] bg-[#F5F5F5] border border-[#D9D9D9] focus-within:border-[#C10007] focus-within:bg-white transition-colors overflow-hidden">
            <Search className="w-4 h-4 text-[#737373] ml-3.5 shrink-0" />
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Bạn cần tìm laptop, PC gaming, màn hình, tai nghe..."
              className="flex-1 h-11 px-3 bg-transparent text-sm text-[#1A1A1A] placeholder:text-[#737373] outline-none"
            />
            {inputVal && (
              <button
                type="button"
                onClick={() => setInputVal("")}
                className="w-8 h-8 flex items-center justify-center text-[#737373] hover:text-[#1A1A1A] cursor-pointer mr-1"
                aria-label="Xóa từ khóa"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              className="tg-press h-11 px-6 bg-[#C10007] hover:bg-[#9F0712] text-white text-sm font-bold cursor-pointer whitespace-nowrap"
            >
              Tìm kiếm
            </button>
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-2 mt-3">
          <span className="text-xs font-semibold text-[#666666]">
            Từ khóa phổ biến:
          </span>
          {QUICK_SEARCH_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() =>
                router.push(`/search?keyword=${encodeURIComponent(tag)}`)
              }
              className="px-2.5 py-1 rounded-[4px] bg-[#F5F5F5] hover:bg-[#FEF2F2] text-xs font-medium text-[#262626] hover:text-[#C10007] border border-[#E5E5E5] transition-colors cursor-pointer"
            >
              {tag}
            </button>
          ))}
        </div>
      </section>

      {!keyword && (
        <EmptyState
          title="Nhập từ khóa để bắt đầu tìm kiếm"
          message="Tra cứu nhanh laptop gaming, PC, màn hình, điện thoại hoặc phụ kiện chính hãng tại TechGear."
          actionLabel="Xem toàn bộ cửa hàng"
          onAction={() => router.push("/shop")}
        />
      )}

      {keyword && error && (
        <ErrorState
          title="Lỗi khi tìm kiếm sản phẩm"
          message={error}
          onRetry={() => executeSearch(keyword, backendPage)}
        />
      )}

      {keyword && !error && isLoading && (
        <div className="space-y-4">
          <h2 className="text-base font-bold text-[#1A1A1A]">
            Đang tìm kiếm cho &ldquo;{keyword}&rdquo;...
          </h2>
          <ProductGridSkeleton count={10} />
        </div>
      )}

      {keyword &&
        !error &&
        !isLoading &&
        pageData &&
        (pageData.totalElements === 0 || pageData.empty) && (
          <EmptyState
            title={`Không tìm thấy sản phẩm cho "${keyword}"`}
            message="Vui lòng kiểm tra lại chính tả hoặc thử từ khóa ngắn gọn hơn."
            actionLabel="Xem toàn bộ sản phẩm"
            onAction={() => router.push("/shop")}
          />
        )}

      {keyword &&
        !error &&
        !isLoading &&
        pageData &&
        pageData.totalElements > 0 &&
        !pageData.empty && (
          <div className="space-y-4">
            <div className="px-4 py-3 bg-white border border-[#E5E5E5] rounded-[8px] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-bold text-[#1A1A1A]">
                Kết quả tìm kiếm cho &ldquo;{keyword}&rdquo;
              </h2>
              <span className="inline-flex items-center px-2.5 py-1 rounded-[4px] bg-[#FEF2F2] text-[#C10007] text-xs font-bold tabular-nums">
                {pageData.totalElements} kết quả
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
              {pageData.content.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {pageData.totalPages > 1 && (
              <div className="py-4 px-4 bg-white border border-[#E5E5E5] rounded-[8px] flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="text-xs font-medium text-[#666666] tabular-nums">
                  Trang {pageData.number + 1} / {pageData.totalPages} ·{" "}
                  {pageData.totalElements} sản phẩm
                </div>

                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => handlePageChange(pageParam - 1)}
                    disabled={pageData.first || pageParam <= 1}
                    className="h-9 px-3 rounded-[6px] border border-[#D9D9D9] bg-white text-[#1A1A1A] font-semibold inline-flex items-center gap-1 hover:border-[#C10007] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Trước
                  </button>

                  {Array.from({ length: pageData.totalPages }, (_, idx) => idx + 1)
                    .filter((p) => {
                      const total = pageData.totalPages;
                      if (total <= 5) return true;
                      if (p === 1 || p === total) return true;
                      return Math.abs(p - pageParam) <= 1;
                    })
                    .map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => handlePageChange(p)}
                        className={`w-9 h-9 flex items-center justify-center rounded-[6px] font-bold transition-colors cursor-pointer tabular-nums ${
                          p === pageParam
                            ? "bg-[#C10007] text-white"
                            : "bg-white border border-[#D9D9D9] text-[#1A1A1A] hover:border-[#C10007]"
                        }`}
                      >
                        {p}
                      </button>
                    ))}

                  <button
                    type="button"
                    onClick={() => handlePageChange(pageParam + 1)}
                    disabled={pageData.last || pageParam >= pageData.totalPages}
                    className="h-9 px-3 rounded-[6px] border border-[#D9D9D9] bg-white text-[#1A1A1A] font-semibold inline-flex items-center gap-1 hover:border-[#C10007] disabled:opacity-40 cursor-pointer"
                  >
                    Sau
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <CustomerShell>
      <Suspense fallback={<ProductGridSkeleton count={10} />}>
        <SearchContent />
      </Suspense>
    </CustomerShell>
  );
}
