"use client";

import React from "react";
import { X, SlidersHorizontal, Search, Check, ChevronDown, Cpu, Tag } from "lucide-react";
import { ProductDto } from "@/types/catalog";

export const PRICE_SEGMENTS = [
  { id: "all", label: "Tất cả giá", min: 0, max: Number.POSITIVE_INFINITY },
  { id: "under-3m", label: "Dưới 3Tr", min: 0, max: 3_000_000 },
  { id: "3m-15m", label: "3 – 15Tr", min: 3_000_000, max: 15_000_000 },
  { id: "15m-30m", label: "15 – 30Tr", min: 15_000_000, max: 30_000_000 },
  { id: "over-30m", label: "Trên 30Tr", min: 30_000_000, max: Number.POSITIVE_INFINITY },
] as const;

export type PriceSegmentId = (typeof PRICE_SEGMENTS)[number]["id"];

export interface SortOption {
  value: string;
  label: string;
}

const KNOWN_BRANDS: Array<{ label: string; regex: RegExp }> = [
  { label: "ASUS", regex: /\b(asus|rog|tuf|vivobook|zenbook)\b/i },
  { label: "Acer", regex: /\b(acer|nitro|predator|swift)\b/i },
  { label: "MSI", regex: /\b(msi|katana|cyborg|stealth|thin)\b/i },
  { label: "Lenovo", regex: /\b(lenovo|legion|loq|ideapad|thinkpad)\b/i },
  { label: "Gigabyte", regex: /\b(gigabyte|aorus)\b/i },
  { label: "Dell", regex: /\b(dell|alienware|inspiron|xps)\b/i },
  { label: "HP", regex: /\b(hp|victus|omen|pavilion)\b/i },
  { label: "Apple", regex: /\b(apple|iphone|macbook|ipad|airpods)\b/i },
  { label: "Samsung", regex: /\b(samsung|galaxy)\b/i },
  { label: "Xiaomi", regex: /\b(xiaomi|redmi|poco)\b/i },
  { label: "LG", regex: /\b(lg|ultragear)\b/i },
  { label: "ViewSonic", regex: /\bviewsonic\b/i },
  { label: "Logitech", regex: /\blogitech\b/i },
  { label: "Razer", regex: /\brazer\b/i },
  { label: "Sony", regex: /\bsony\b/i },
  { label: "Corsair", regex: /\bcorsair\b/i },
  { label: "Akko", regex: /\bakko\b/i },
  { label: "SteelSeries", regex: /\bsteelseries\b/i },
  { label: "HyperX", regex: /\bhyperx\b/i },
  { label: "Keychron", regex: /\bkeychron\b/i },
];

const KNOWN_SPECS: Array<{ label: string; regex: RegExp }> = [
  { label: "RTX 5070", regex: /\brtx\s*5070\b/i },
  { label: "RTX 5060", regex: /\brtx\s*5060\b/i },
  { label: "RTX 4060", regex: /\brtx\s*4060\b/i },
  { label: "RTX 4050", regex: /\brtx\s*4050\b/i },
  { label: "RTX 3050", regex: /\brtx\s*3050\b/i },
  { label: "Core Ultra", regex: /\bcore\s*ultra\b/i },
  { label: "Intel Core i7", regex: /\b(core\s*i7|i7[-\s]?\d{4,5}|core\s*7[-\s]?\d{3})\b/i },
  { label: "Intel Core i5", regex: /\b(core\s*i5|i5[-\s]?\d{4,5}|core\s*5[-\s]?\d{3})\b/i },
  { label: "AMD Ryzen", regex: /\bryzen\s*[3579]\b/i },
  { label: "RAM 32GB", regex: /\b32\s*gb\b/i },
  { label: "RAM 16GB", regex: /\b16\s*gb\b/i },
  { label: "200Hz+", regex: /\b(200|210|220|240|255|260|280|300|360)\s*hz\b/i },
  { label: "OLED", regex: /\boled\b/i },
  { label: "2K / QHD", regex: /\b(2k|qhd|2560\s*x\s*1440)\b/i },
];

export function extractSmartFacets(products: ProductDto[]): {
  brands: string[];
  specs: string[];
} {
  const brandCounts = new Map<string, number>();
  const specCounts = new Map<string, number>();

  for (const p of products) {
    const hay = `${p.name} ${p.description || ""}`;
    for (const b of KNOWN_BRANDS) {
      if (b.regex.test(hay)) {
        brandCounts.set(b.label, (brandCounts.get(b.label) || 0) + 1);
      }
    }
    for (const s of KNOWN_SPECS) {
      if (s.regex.test(hay)) {
        specCounts.set(s.label, (specCounts.get(s.label) || 0) + 1);
      }
    }
  }

  const brands = Array.from(brandCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([label]) => label);

  const specs = Array.from(specCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([label]) => label);

  return { brands, specs };
}

export function matchesSmartBrand(product: ProductDto, brand: string): boolean {
  if (!brand) return true;
  const entry = KNOWN_BRANDS.find((b) => b.label === brand);
  if (!entry) return true;
  return entry.regex.test(`${product.name} ${product.description || ""}`);
}

export function matchesSmartSpec(product: ProductDto, spec: string): boolean {
  if (!spec) return true;
  const entry = KNOWN_SPECS.find((s) => s.label === spec);
  if (!entry) return true;
  return entry.regex.test(`${product.name} ${product.description || ""}`);
}

interface FacetedFilterBarProps {
  priceRange: PriceSegmentId;
  onPriceRangeChange: (id: PriceSegmentId) => void;
  inStockOnly: boolean;
  onInStockToggle: () => void;
  quickFilter: string;
  onQuickFilterChange: (val: string) => void;
  sort: string;
  sortOptions: readonly SortOption[];
  onSortChange: (val: string) => void;
  shownCount: number;
  totalCount: number;
  isLoading?: boolean;
  onResetAll: () => void;
  availableBrands?: string[];
  selectedBrand?: string;
  onBrandChange?: (brand: string) => void;
  availableSpecs?: string[];
  selectedSpec?: string;
  onSpecChange?: (spec: string) => void;
}

export function FacetedFilterBar({
  priceRange,
  onPriceRangeChange,
  inStockOnly,
  onInStockToggle,
  quickFilter,
  onQuickFilterChange,
  sort,
  sortOptions,
  onSortChange,
  shownCount,
  totalCount,
  isLoading = false,
  onResetAll,
  availableBrands = [],
  selectedBrand = "",
  onBrandChange,
  availableSpecs = [],
  selectedSpec = "",
  onSpecChange,
}: FacetedFilterBarProps) {
  const hasActiveFilter =
    priceRange !== "all" ||
    inStockOnly ||
    quickFilter.trim().length > 0 ||
    Boolean(selectedBrand) ||
    Boolean(selectedSpec);
  const activePriceLabel = PRICE_SEGMENTS.find((p) => p.id === priceRange)?.label;

  return (
    <section className="bg-white border border-[#E5E5E5] rounded-[8px] p-3.5 sm:p-4 mb-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Price Filter Chips + In-Stock Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="hidden lg:inline-flex items-center gap-1.5 text-xs font-bold text-[#1A1A1A] mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#C10007]" />
            Bộ lọc:
          </div>

          <div
            role="group"
            aria-label="Lọc khoảng giá"
            className="flex flex-wrap items-center gap-1.5"
          >
            {PRICE_SEGMENTS.map((seg) => {
              const active = priceRange === seg.id;
              return (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => onPriceRangeChange(seg.id)}
                  className={`h-8 px-3 rounded-[4px] text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#C10007] text-white border border-[#C10007]"
                      : "bg-[#F5F5F5] text-[#262626] border border-[#E5E5E5] hover:border-[#C10007] hover:text-[#C10007]"
                  }`}
                >
                  {seg.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onInStockToggle}
            className={`h-8 px-3 rounded-[4px] border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              inStockOnly
                ? "bg-[#16A34A] text-white border-[#16A34A]"
                : "bg-white text-[#262626] border-[#D9D9D9] hover:border-[#C10007] hover:text-[#C10007]"
            }`}
          >
            <span
              className={`w-3.5 h-3.5 rounded-[3px] flex items-center justify-center ${
                inStockOnly
                  ? "bg-white/25 text-white"
                  : "border border-[#BDBDBD]"
              }`}
            >
              {inStockOnly && <Check className="w-2.5 h-2.5 stroke-[3]" />}
            </span>
            <span>Chỉ còn hàng</span>
          </button>
        </div>

        {/* Right: Quick Filter + Count + Sort */}
        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-48">
            <Search className="w-3.5 h-3.5 text-[#8C8C8C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={quickFilter}
              onChange={(e) => onQuickFilterChange(e.target.value)}
              placeholder="Lọc nhanh tên, hãng..."
              className="w-full h-9 pl-8 pr-3 bg-[#F5F5F5] focus:bg-white border border-[#E5E5E5] focus:border-[#C10007] rounded-[6px] text-xs text-[#1A1A1A] placeholder:text-[#8C8C8C] outline-none transition-colors"
            />
          </div>

          <div className="text-xs font-semibold text-[#666666] px-1 whitespace-nowrap tabular-nums">
            {isLoading ? "···" : `${shownCount} / ${totalCount} SP`}
          </div>

          <div className="relative inline-flex items-center">
            <select
              aria-label="Sắp xếp sản phẩm"
              value={sort}
              onChange={(e) => onSortChange(e.target.value)}
              className="h-9 pl-3 pr-8 py-0 leading-9 appearance-none bg-white border border-[#D9D9D9] hover:border-[#999999] focus:border-[#C10007] rounded-[6px] text-xs text-[#1A1A1A] font-semibold outline-none cursor-pointer"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#666666] absolute right-2.5 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Smart Attribute Filters Row: Brand & Hardware Specs */}
      {(availableBrands.length > 0 || availableSpecs.length > 0) && (
        <div className="mt-3 pt-3 border-t border-[#F0F0F0] flex flex-col gap-2">
          {availableBrands.length > 0 && onBrandChange && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#525252] mr-1 min-w-[66px]">
                <Tag className="w-3 h-3 text-[#737373]" />
                Hãng:
              </span>
              {availableBrands.map((brand) => {
                const active = selectedBrand === brand;
                return (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => onBrandChange(active ? "" : brand)}
                    className={`h-7 px-2.5 rounded-[4px] text-[11.5px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#0A0A0A] text-white border border-[#0A0A0A]"
                        : "bg-white text-[#262626] border border-[#E5E5E5] hover:border-[#0A0A0A] hover:text-[#0A0A0A]"
                    }`}
                  >
                    {brand}
                  </button>
                );
              })}
            </div>
          )}

          {availableSpecs.length > 0 && onSpecChange && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#525252] mr-1 min-w-[66px]">
                <Cpu className="w-3 h-3 text-[#737373]" />
                Cấu hình:
              </span>
              {availableSpecs.map((spec) => {
                const active = selectedSpec === spec;
                return (
                  <button
                    key={spec}
                    type="button"
                    onClick={() => onSpecChange(active ? "" : spec)}
                    className={`h-7 px-2.5 rounded-[4px] text-[11.5px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#155DFC] text-white border border-[#155DFC]"
                        : "bg-[#F8FAFC] text-[#334155] border border-[#E2E8F0] hover:border-[#155DFC] hover:text-[#155DFC]"
                    }`}
                  >
                    {spec}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Active Removable Filter Chips */}
      {hasActiveFilter && (
        <div className="flex flex-wrap items-center gap-2 pt-3 mt-3 border-t border-[#E5E5E5]">
          <span className="text-[11px] font-semibold text-[#666666]">
            Đang lọc:
          </span>

          {priceRange !== "all" && (
            <button
              type="button"
              onClick={() => onPriceRangeChange("all")}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#FEF2F2] text-[#C10007] border border-[#FECACA] text-xs font-semibold hover:bg-[#FEE2E2] cursor-pointer"
            >
              <span>Giá: {activePriceLabel}</span>
              <X className="w-3 h-3" />
            </button>
          )}

          {selectedBrand && onBrandChange && (
            <button
              type="button"
              onClick={() => onBrandChange("")}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#171717] text-white text-xs font-semibold hover:bg-[#333333] cursor-pointer"
            >
              <span>Hãng: {selectedBrand}</span>
              <X className="w-3 h-3" />
            </button>
          )}

          {selectedSpec && onSpecChange && (
            <button
              type="button"
              onClick={() => onSpecChange("")}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#EFF6FF] text-[#155DFC] border border-[#BFDBFE] text-xs font-semibold hover:bg-[#DBEAFE] cursor-pointer"
            >
              <span>Cấu hình: {selectedSpec}</span>
              <X className="w-3 h-3" />
            </button>
          )}

          {inStockOnly && (
            <button
              type="button"
              onClick={onInStockToggle}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold hover:bg-emerald-100 cursor-pointer"
            >
              <span>Còn hàng</span>
              <X className="w-3 h-3" />
            </button>
          )}

          {quickFilter.trim() && (
            <button
              type="button"
              onClick={() => onQuickFilterChange("")}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#FEF2F2] text-[#C10007] border border-[#FECACA] text-xs font-semibold hover:bg-[#FEE2E2] cursor-pointer"
            >
              <span>&ldquo;{quickFilter.trim()}&rdquo;</span>
              <X className="w-3 h-3" />
            </button>
          )}

          <button
            type="button"
            onClick={onResetAll}
            className="ml-auto text-xs font-bold text-[#C10007] hover:underline cursor-pointer"
          >
            Xóa bộ lọc
          </button>
        </div>
      )}
    </section>
  );
}
