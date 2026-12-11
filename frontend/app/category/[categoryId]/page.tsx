"use client";

import React, { use, Suspense, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { ProductCard } from "@/components/product/ProductCard";
import {
  FacetedFilterBar,
  PRICE_SEGMENTS,
  PriceSegmentId,
  extractSmartFacets,
  matchesSmartBrand,
  matchesSmartSpec,
} from "@/components/catalog/FacetedFilterBar";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import {
  EmptyState,
  ErrorState,
  ProductGridSkeleton,
} from "@/components/ui/FeedbackStates";
import {
  getCategoriesApi,
  getCategoryByIdApi,
  getProductsByCategoryApi,
} from "@/lib/api/catalog";
import { ApiError } from "@/lib/api/client";
import { CategoryDto, Page, ProductDto } from "@/types/catalog";

const VALID_SORTS = [
  { value: "createdAt,desc", label: "Mới nhất" },
  { value: "price,asc", label: "Giá: Thấp → Cao" },
  { value: "price,desc", label: "Giá: Cao → Thấp" },
  { value: "name,asc", label: "Tên: A – Z" },
] as const;

type SortValue = (typeof VALID_SORTS)[number]["value"];

function CategoryContent({
  params,
}: {
  params: Promise<{ categoryId: string }>;
}) {
  const { categoryId: rawCatId } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();

  const numericCatId = Number(rawCatId);
  const isValidCatId =
    !isNaN(numericCatId) && numericCatId > 0 && Number.isInteger(numericCatId);

  const pageParam = parseInt(searchParams.get("page") || "0", 10);
  const page = isNaN(pageParam) || pageParam < 0 ? 0 : pageParam;

  const rawSort = searchParams.get("sort") || "createdAt,desc";
  const sort: SortValue = VALID_SORTS.some((s) => s.value === rawSort)
    ? (rawSort as SortValue)
    : "createdAt,desc";

  const size = 20;

  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [category, setCategory] = useState<CategoryDto | null>(null);
  const [pageData, setPageData] = useState<Page<ProductDto>>({
    content: [],
    totalElements: 0,
    totalPages: 0,
    size,
    number: 0,
    first: true,
    last: true,
    empty: true,
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isNotFound, setIsNotFound] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [priceRange, setPriceRange] = useState<PriceSegmentId>("all");
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [quickFilter, setQuickFilter] = useState<string>("");
  const [selectedBrand, setSelectedBrand] = useState<string>("");
  const [selectedSpec, setSelectedSpec] = useState<string>("");

  useEffect(() => {
    let isMounted = true;
    getCategoriesApi()
      .then((cats) => {
        if (isMounted && Array.isArray(cats) && cats.length > 0) {
          setCategories(cats);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  const loadData = useCallback(
    async (catId: number, targetPage: number, targetSort: string) => {
      setIsLoading(true);
      setError(null);
      setIsNotFound(false);

      try {
        const [catRes, prodRes] = await Promise.all([
          getCategoryByIdApi(catId),
          getProductsByCategoryApi(catId, {
            page: targetPage,
            size,
            sort: targetSort,
          }),
        ]);
        setCategory(catRes);
        setPageData(prodRes);
      } catch (err: unknown) {
        if (err instanceof ApiError && err.status === 404) {
          setIsNotFound(true);
        } else {
          const msg =
            err instanceof ApiError
              ? err.message
              : err instanceof Error
              ? err.message
              : "Không thể tải danh mục sản phẩm lúc này.";
          setError(msg);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [size]
  );

  useEffect(() => {
    if (!isValidCatId) {
      setIsNotFound(true);
      setIsLoading(false);
      return;
    }
    setPriceRange("all");
    setInStockOnly(false);
    setQuickFilter("");
    setSelectedBrand("");
    setSelectedSpec("");
    loadData(numericCatId, page, sort);
  }, [isValidCatId, numericCatId, page, sort, loadData]);

  const handleSortChange = (newSort: string) => {
    const currentParams = new URLSearchParams(searchParams.toString());
    currentParams.set("sort", newSort);
    currentParams.set("page", "0");
    router.push(`/category/${numericCatId}?${currentParams.toString()}`);
  };

  const handlePageChange = (newPage: number) => {
    const currentParams = new URLSearchParams(searchParams.toString());
    currentParams.set("page", String(newPage));
    router.push(`/category/${numericCatId}?${currentParams.toString()}`);
  };

  if (isNotFound) {
    return (
      <div>
        <Breadcrumbs
          items={[
            { label: "Cửa hàng", href: "/shop" },
            { label: "Không tìm thấy danh mục", isCurrent: true },
          ]}
        />
        <div className="my-8">
          <EmptyState
            title="Không tìm thấy danh mục"
            message="Danh mục sản phẩm bạn yêu cầu không tồn tại hoặc đã ngừng kinh doanh."
            actionLabel="Quay lại cửa hàng"
            onAction={() => router.push("/shop")}
          />
        </div>
      </div>
    );
  }

  if (error && !isLoading) {
    return (
      <div>
        <Breadcrumbs
          items={[
            { label: "Cửa hàng", href: "/shop" },
            { label: "Lỗi tải dữ liệu", isCurrent: true },
          ]}
        />
        <div className="my-8">
          <ErrorState
            title="Lỗi tải dữ liệu danh mục"
            message={error}
            onRetry={() => loadData(numericCatId, page, sort)}
          />
        </div>
      </div>
    );
  }

  const { brands: availableBrands, specs: availableSpecs } = extractSmartFacets(
    pageData.content
  );

  const activePriceSpec =
    PRICE_SEGMENTS.find((r) => r.id === priceRange) || PRICE_SEGMENTS[0];
  const filteredProducts = pageData.content.filter((item) => {
    if (inStockOnly && item.stockQuantity <= 0) return false;
    if (item.price < activePriceSpec.min || item.price > activePriceSpec.max)
      return false;
    if (!matchesSmartBrand(item, selectedBrand)) return false;
    if (!matchesSmartSpec(item, selectedSpec)) return false;
    if (quickFilter.trim()) {
      const q = quickFilter.trim().toLowerCase();
      const hay = `${item.name} ${item.description || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const resetLocalFilters = () => {
    setPriceRange("all");
    setInStockOnly(false);
    setQuickFilter("");
    setSelectedBrand("");
    setSelectedSpec("");
  };

  const totalElements = pageData.totalElements;
  const totalPages = pageData.totalPages;

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Cửa hàng", href: "/shop" },
          { label: category?.name || "Danh mục", isCurrent: true },
        ]}
      />

      {/* Clean Retail Category Header + Category Switcher */}
      <section className="bg-white border border-[#E5E5E5] rounded-[8px] mb-4 overflow-hidden">
        <div className="px-4 py-4 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {isLoading ? (
            <div className="space-y-2 animate-pulse">
              <div className="h-6 w-48 bg-[#F0F0F0] rounded-[4px]" />
              <div className="h-4 w-72 bg-[#F5F5F5] rounded-[4px]" />
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="font-display text-lg sm:text-[22px] font-extrabold tracking-tight text-[#1A1A1A]">
                  {category?.name}
                </h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] bg-[#F5F5F5] border border-[#E5E5E5] text-[11.5px] font-bold text-[#525252] tabular-nums">
                  {totalElements} sản phẩm
                </span>
              </div>
              {category?.description && category.description.trim() && (
                <p className="text-xs sm:text-[13px] text-[#666666] mt-1 max-w-2xl">
                  {category.description}
                </p>
              )}
            </div>
          )}

          <div className="hidden md:flex items-center gap-2 text-[11.5px] font-semibold text-[#525252] shrink-0">
            <span className="px-2.5 py-1 rounded-[4px] bg-[#FAFAFA] border border-[#E5E5E5]">
              Chính hãng 100%
            </span>
            <span className="px-2.5 py-1 rounded-[4px] bg-[#FAFAFA] border border-[#E5E5E5]">
              Giao nhanh 2H
            </span>
          </div>
        </div>

        <div className="px-4 py-2.5 sm:px-5 bg-[#FAFAFA] border-t border-[#F0F0F0] overflow-x-auto hide-scrollbar">
          <div className="flex items-center gap-2 min-w-max">
            <Link
              href="/shop"
              className="h-8 px-3.5 inline-flex items-center rounded-[4px] bg-white text-[#262626] border border-[#E5E5E5] hover:border-[#C10007] hover:text-[#C10007] text-xs font-semibold transition-colors"
            >
              Tất cả sản phẩm
            </Link>

            {categories.map((cat) => {
              const isActive = cat.id === numericCatId;
              return (
                <Link
                  key={cat.id}
                  href={`/category/${cat.id}`}
                  className={`h-8 px-3.5 inline-flex items-center rounded-[4px] text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-[#C10007] text-white"
                      : "bg-white text-[#262626] border border-[#E5E5E5] hover:border-[#C10007] hover:text-[#C10007]"
                  }`}
                >
                  {cat.name}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <FacetedFilterBar
        priceRange={priceRange}
        onPriceRangeChange={setPriceRange}
        inStockOnly={inStockOnly}
        onInStockToggle={() => setInStockOnly((v) => !v)}
        quickFilter={quickFilter}
        onQuickFilterChange={setQuickFilter}
        sort={sort}
        sortOptions={VALID_SORTS}
        onSortChange={handleSortChange}
        shownCount={filteredProducts.length}
        totalCount={totalElements}
        isLoading={isLoading}
        onResetAll={resetLocalFilters}
        availableBrands={availableBrands}
        selectedBrand={selectedBrand}
        onBrandChange={setSelectedBrand}
        availableSpecs={availableSpecs}
        selectedSpec={selectedSpec}
        onSpecChange={setSelectedSpec}
      />

      {isLoading ? (
        <div className="mb-10">
          <ProductGridSkeleton count={10} />
        </div>
      ) : totalElements === 0 || pageData.empty ? (
        <div className="my-8">
          <EmptyState
            title="Chưa có sản phẩm trong danh mục này"
            message="Bạn có thể khám phá các danh mục khác tại cửa hàng."
            actionLabel="Xem tất cả sản phẩm"
            onAction={() => router.push("/shop")}
          />
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="my-6">
          <EmptyState
            title="Không tìm thấy thiết bị khớp bộ lọc hiện tại"
            message="Thử mở rộng khoảng giá hoặc xóa từ khóa lọc nhanh."
            actionLabel="Xóa bộ lọc"
            onAction={resetLocalFilters}
          />
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 mb-8">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {!isLoading && totalPages > 1 && (
        <section className="py-4 px-4 bg-white border border-[#E5E5E5] rounded-[8px] mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs font-medium text-[#666666] tabular-nums">
            Trang{" "}
            <span className="font-bold text-[#1A1A1A]">
              {pageData.number + 1}
            </span>{" "}
            / {pageData.totalPages} · {totalElements} sản phẩm
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => handlePageChange(page - 1)}
              disabled={pageData.first || page <= 0}
              className="h-9 px-3 rounded-[6px] border border-[#D9D9D9] bg-white text-[#1A1A1A] font-semibold inline-flex items-center gap-1 hover:border-[#C10007] hover:text-[#C10007] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Trước
            </button>

            {(() => {
              const items: (number | "ellipsis")[] = [];
              for (let i = 0; i < totalPages; i++) {
                if (i === 0 || i === totalPages - 1 || Math.abs(i - page) <= 1) {
                  items.push(i);
                } else if (items[items.length - 1] !== "ellipsis") {
                  items.push("ellipsis");
                }
              }
              return items.map((item, idx) =>
                item === "ellipsis" ? (
                  <span
                    key={`e-${idx}`}
                    className="w-8 h-9 flex items-center justify-center text-[#8C8C8C] select-none"
                  >
                    …
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handlePageChange(item)}
                    className={`w-9 h-9 flex items-center justify-center rounded-[6px] font-bold transition-colors cursor-pointer tabular-nums ${
                      item === page
                        ? "bg-[#C10007] text-white"
                        : "bg-white border border-[#D9D9D9] text-[#1A1A1A] hover:border-[#C10007] hover:text-[#C10007]"
                    }`}
                  >
                    {item + 1}
                  </button>
                )
              );
            })()}

            <button
              type="button"
              onClick={() => handlePageChange(page + 1)}
              disabled={pageData.last || page >= totalPages - 1}
              className="h-9 px-3 rounded-[6px] border border-[#D9D9D9] bg-white text-[#1A1A1A] font-semibold inline-flex items-center gap-1 hover:border-[#C10007] hover:text-[#C10007] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              Sau
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

export default function CategoryPage({
  params,
}: {
  params: Promise<{ categoryId: string }>;
}) {
  return (
    <CustomerShell>
      <Suspense fallback={<ProductGridSkeleton count={10} />}>
        <CategoryContent params={params} />
      </Suspense>
    </CustomerShell>
  );
}
