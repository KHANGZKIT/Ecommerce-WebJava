"use client";

import React, { Suspense, useEffect, useState, useCallback } from "react";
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
import { getCategoriesApi, getProductsApi } from "@/lib/api/catalog";
import { CategoryDto, Page, ProductDto } from "@/types/catalog";

const DEFAULT_VI_CATEGORIES = [
  { id: 1, name: "Laptop" },
  { id: 16, name: "PC Gaming" },
  { id: 11, name: "Màn hình" },
  { id: 13, name: "Điện thoại" },
  { id: 8, name: "Bàn phím cơ" },
  { id: 9, name: "Chuột Gaming" },
  { id: 10, name: "Tai nghe" },
  { id: 14, name: "Tablet" },
  { id: 15, name: "Đồng hồ" },
  { id: 12, name: "Phụ kiện" },
];

const VALID_SORTS = [
  { value: "createdAt,desc", label: "Mới nhất" },
  { value: "name,asc", label: "Tên: A – Z" },
  { value: "price,asc", label: "Giá: Thấp → Cao" },
  { value: "price,desc", label: "Giá: Cao → Thấp" },
] as const;

type SortValue = (typeof VALID_SORTS)[number]["value"];

function ShopContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const pageParam = parseInt(searchParams.get("page") || "0", 10);
  const page = isNaN(pageParam) || pageParam < 0 ? 0 : pageParam;

  const rawSort = searchParams.get("sort") || "createdAt,desc";
  const sort: SortValue = VALID_SORTS.some((s) => s.value === rawSort)
    ? (rawSort as SortValue)
    : "createdAt,desc";

  const size = 20;

  const [categories, setCategories] = useState<CategoryDto[]>([]);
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

  const loadProducts = useCallback(
    async (targetPage: number, targetSort: string) => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getProductsApi({
          page: targetPage,
          size,
          sort: targetSort,
        });
        setPageData(data);
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : "Không thể tải danh mục thiết bị lúc này.";
        setError(msg);
      } finally {
        setIsLoading(false);
      }
    },
    [size]
  );

  useEffect(() => {
    loadProducts(page, sort);
  }, [page, sort, loadProducts]);

  const handleSortChange = (newSort: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("sort", newSort);
    params.set("page", "0");
    router.push(`/shop?${params.toString()}`);
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(newPage));
    router.push(`/shop?${params.toString()}`);
  };

  const displayCategories =
    categories.length > 0
      ? categories
      : DEFAULT_VI_CATEGORIES.map((c) => ({
          id: c.id,
          name: c.name,
          description: "",
          active: true,
          createdAt: "",
        }));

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
      const hay = `${item.name} ${item.description || ""} ${
        item.category?.name || ""
      }`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const hasLocalFilter =
    priceRange !== "all" ||
    inStockOnly ||
    quickFilter.trim().length > 0 ||
    Boolean(selectedBrand) ||
    Boolean(selectedSpec);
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
    <CustomerShell>
      <Breadcrumbs
        items={[{ label: "Cửa hàng", href: "/shop", isCurrent: true }]}
      />

      {/* Clean Retail Catalog Header + Category Switcher */}
      <section className="bg-white border border-[#E5E5E5] rounded-[8px] mb-4 overflow-hidden">
        <div className="px-4 py-4 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="font-display text-lg sm:text-[22px] font-extrabold tracking-tight text-[#1A1A1A]">
                Tất cả sản phẩm
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] bg-[#F5F5F5] border border-[#E5E5E5] text-[11.5px] font-bold text-[#525252] tabular-nums">
                {totalElements} sản phẩm
              </span>
            </div>
            <p className="text-xs sm:text-[13px] text-[#666666] mt-1">
              PC Gaming, Laptop, Màn hình, Smartphone & Gaming Gear chính hãng · Giao nhanh 2H · Trả góp 0%
            </p>
          </div>

          <div className="hidden md:flex items-center gap-2 text-[11.5px] font-semibold text-[#525252] shrink-0">
            <span className="px-2.5 py-1 rounded-[4px] bg-[#FAFAFA] border border-[#E5E5E5]">
              Bảo hành chính hãng
            </span>
            <span className="px-2.5 py-1 rounded-[4px] bg-[#FAFAFA] border border-[#E5E5E5]">
              Đổi mới 30 ngày
            </span>
          </div>
        </div>

        <div className="px-4 py-2.5 sm:px-5 bg-[#FAFAFA] border-t border-[#F0F0F0] overflow-x-auto hide-scrollbar">
          <div className="flex items-center gap-2 min-w-max">
            <Link
              href="/shop"
              className="h-8 px-3.5 inline-flex items-center rounded-[4px] bg-[#C10007] text-white text-xs font-bold"
            >
              Tất cả ({totalElements})
            </Link>

            {displayCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.id}`}
                className="h-8 px-3.5 inline-flex items-center rounded-[4px] bg-white text-[#262626] border border-[#E5E5E5] hover:border-[#C10007] hover:text-[#C10007] text-xs font-semibold transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Faceted Filter Bar */}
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

      {/* 5-Column Product Grid */}
      {isLoading ? (
        <div className="mb-10">
          <ProductGridSkeleton count={10} />
        </div>
      ) : error ? (
        <div className="my-6">
          <ErrorState
            title="Không thể tải dữ liệu sản phẩm"
            message={error}
            onRetry={() => loadProducts(page, sort)}
          />
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="my-6">
          <EmptyState
            title="Không tìm thấy thiết bị phù hợp"
            message={
              hasLocalFilter
                ? "Thử mở rộng khoảng giá hoặc xóa từ khóa lọc nhanh."
                : "Hiện chưa có sản phẩm nào trong cửa hàng."
            }
            actionLabel={hasLocalFilter ? "Xóa bộ lọc" : "Làm mới danh sách"}
            onAction={() =>
              hasLocalFilter ? resetLocalFilters() : loadProducts(0, sort)
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 mb-8">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* GearVN Sharp Pagination */}
      {!isLoading && !error && totalElements > 0 && totalPages > 1 && (
        <section className="py-4 px-4 bg-white border border-[#E5E5E5] rounded-[8px] flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
          <div className="text-xs font-medium text-[#666666] tabular-nums">
            Trang <span className="font-bold text-[#1A1A1A]">{page + 1}</span> /{" "}
            {totalPages} · {totalElements} sản phẩm
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 0 || pageData.first}
              className="h-9 px-3 rounded-[6px] border border-[#D9D9D9] bg-white text-[#1A1A1A] font-semibold inline-flex items-center gap-1 hover:border-[#C10007] hover:text-[#C10007] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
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
                    className={`w-9 h-9 rounded-[6px] font-bold transition-colors cursor-pointer flex items-center justify-center tabular-nums ${
                      item === page
                        ? "bg-[#C10007] text-white"
                        : "bg-white text-[#1A1A1A] border border-[#D9D9D9] hover:border-[#C10007] hover:text-[#C10007]"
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
              disabled={page >= totalPages - 1 || pageData.last}
              className="h-9 px-3 rounded-[6px] border border-[#D9D9D9] bg-white text-[#1A1A1A] font-semibold inline-flex items-center gap-1 hover:border-[#C10007] hover:text-[#C10007] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              Sau
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      )}
    </CustomerShell>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <CustomerShell>
          <ProductGridSkeleton count={10} />
        </CustomerShell>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
