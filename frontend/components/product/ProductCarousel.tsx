"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Truck, Zap } from "lucide-react";
import { ProductDto } from "@/types/catalog";
import { ProductCard } from "./ProductCard";
import { ProductGridSkeleton } from "@/components/ui/FeedbackStates";
import { FlashCountdown } from "@/components/ui/magic/LuminousEffects";

interface BrandQuickLink {
  label: string;
  href: string;
}

interface ProductCarouselProps {
  indexLabel?: string;
  title: string;
  subtitle?: string;
  promoTag?: string;
  brandLinks?: BrandQuickLink[];
  viewAllHref: string;
  viewAllText?: string;
  products: ProductDto[];
  isLoading?: boolean;
  isError?: boolean;
  emptyMessage?: string;
  mode?: "grid" | "carousel";
  variant?: "default" | "flash";
  maxGridItems?: number;
}

export function ProductCarousel({
  title,
  promoTag = "Miễn phí giao hàng",
  brandLinks,
  viewAllHref,
  viewAllText = "Xem tất cả",
  products,
  isLoading = false,
  isError = false,
  emptyMessage = "Chưa có sản phẩm nào trong mục này.",
  mode = "grid",
  variant = "default",
  maxGridItems = 5,
}: ProductCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(false);

  const isFlash = variant === "flash";

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 6);
  }, []);

  useEffect(() => {
    if (mode !== "carousel") return;
    checkScroll();
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);
    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [products, isLoading, checkScroll, mode]);

  const handleScroll = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const scrollAmount = Math.max(el.clientWidth * 0.78, 280);
    el.scrollTo({
      left:
        direction === "left"
          ? el.scrollLeft - scrollAmount
          : el.scrollLeft + scrollAmount,
      behavior: "smooth",
    });
  };

  return (
    <section
      className={`rounded-[8px] p-4 sm:p-5 ${
        isFlash
          ? "bg-[#FFD500] border border-[#F0C400] shadow-xs"
          : "bg-white border border-[#E5E5E5]"
      }`}
    >
      {/* GearVN Shelf Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-3">
          {isFlash ? (
            <>
              <h2 className="font-display text-lg sm:text-[21px] font-black uppercase tracking-tight text-[#0A0A0A] inline-flex items-center gap-2">
                <Zap className="w-5 h-5 fill-[#C10007] text-[#C10007]" />
                <span>{title}</span>
              </h2>
              <FlashCountdown />
            </>
          ) : (
            <>
              <h2 className="font-display text-[18px] sm:text-[20px] font-bold text-[#1A1A1A] tracking-[-0.015em]">
                {title}
              </h2>
              {promoTag && (
                <>
                  <span className="hidden sm:inline-block h-4 w-[1px] bg-[#D9D9D9]" />
                  <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A1A1A]">
                    <Truck className="w-4 h-4 text-[#C10007]" />
                    <span>{promoTag}</span>
                  </span>
                </>
              )}
            </>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {brandLinks && brandLinks.length > 0 && !isFlash && (
            <div className="hidden lg:flex items-center gap-1.5">
              {brandLinks.map((b) => (
                <Link
                  key={b.label}
                  href={b.href}
                  className="px-2.5 py-1 rounded-[4px] bg-[#F5F5F5] hover:bg-[#FEF2F2] text-[12px] font-semibold text-[#333333] hover:text-[#C10007] transition-colors"
                >
                  {b.label}
                </Link>
              ))}
            </div>
          )}

          <Link
            href={viewAllHref}
            className={`inline-flex items-center gap-0.5 text-[13px] font-semibold whitespace-nowrap transition-colors ${
              isFlash
                ? "px-3 py-1 rounded-[4px] bg-[#0A0A0A] text-white hover:bg-[#C10007]"
                : "text-[#155DFC] hover:text-[#C10007]"
            }`}
          >
            <span>{viewAllText.replace(/\s*→\s*$/, "")}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>

          {mode === "carousel" && products.length > 5 && (
            <div className="hidden sm:flex items-center gap-1 pl-2 border-l border-black/10">
              <button
                type="button"
                onClick={() => handleScroll("left")}
                disabled={!canScrollLeft}
                className={`tg-press w-7 h-7 rounded-[4px] flex items-center justify-center border cursor-pointer ${
                  canScrollLeft
                    ? "bg-white text-[#1A1A1A] border-[#D9D9D9] hover:border-[#C10007] hover:text-[#C10007]"
                    : "bg-white/60 text-[#999999] border-[#E5E5E5] opacity-50 cursor-not-allowed"
                }`}
                aria-label={`Cuộn trái ${title}`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleScroll("right")}
                disabled={!canScrollRight}
                className={`tg-press w-7 h-7 rounded-[4px] flex items-center justify-center border cursor-pointer ${
                  canScrollRight
                    ? "bg-white text-[#1A1A1A] border-[#D9D9D9] hover:border-[#C10007] hover:text-[#C10007]"
                    : "bg-white/60 text-[#999999] border-[#E5E5E5] opacity-50 cursor-not-allowed"
                }`}
                aria-label={`Cuộn phải ${title}`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <ProductGridSkeleton count={5} />
      ) : isError ? (
        <div className="p-6 bg-white border border-[#E5E5E5] rounded-[8px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-[#1A1A1A]">
              Chưa thể kết nối tới dịch vụ sản phẩm
            </p>
            <p className="text-xs text-[#666666] mt-1">
              Khởi động API Gateway (cổng 8080) để hiển thị danh sách{" "}
              {title.toLowerCase()} từ cơ sở dữ liệu.
            </p>
          </div>
          <Link
            href={viewAllHref}
            className="inline-flex items-center justify-center px-5 h-9 bg-[#C10007] hover:bg-[#9F0712] text-white text-xs font-bold rounded-[6px] transition-colors shrink-0"
          >
            Mở cửa hàng
          </Link>
        </div>
      ) : products.length === 0 ? (
        <div className="py-10 px-6 bg-white border border-[#E5E5E5] rounded-[8px] text-center">
          <p className="text-sm text-[#666666] mb-4">{emptyMessage}</p>
          <Link
            href={viewAllHref}
            className="inline-flex items-center justify-center px-5 h-9 bg-[#C10007] hover:bg-[#9F0712] text-white text-xs font-bold rounded-[6px] transition-colors"
          >
            Khám phá tất cả
          </Link>
        </div>
      ) : mode === "grid" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {products.slice(0, maxGridItems).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              flashSale={isFlash}
            />
          ))}
        </div>
      ) : (
        <div
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto hide-scrollbar snap-x snap-mandatory scroll-smooth pb-1"
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="shrink-0 snap-start w-[calc(50%-6px)] sm:w-[calc(33.333%-8px)] lg:w-[calc(20%-9.6px)] min-w-[210px]"
            >
              <ProductCard product={product} flashSale={isFlash} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
