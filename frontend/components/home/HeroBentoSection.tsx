"use client";

import React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  CreditCard,
  Truck,
  RotateCcw,
  ArrowUpRight,
  Flame,
} from "lucide-react";
import { ProductDto } from "@/types/catalog";
import { formatVndPrice } from "@/components/product/ProductCard";
import { getProductSpecSummary } from "@/lib/formatProduct";
import { HeroBannerCarousel } from "./HeroBannerCarousel";

interface HeroBentoSectionProps {
  featuredPicks: ProductDto[];
}

const TRUST_GUARANTEES = [
  {
    icon: ShieldCheck,
    title: "Chính hãng 100%",
    subtitle: "Nguyên seal VAT, bảo hành ủy quyền",
  },
  {
    icon: CreditCard,
    title: "Trả góp 0% · MoMo QR",
    subtitle: "Thanh toán nhanh qua cổng MoMo v3",
  },
  {
    icon: Truck,
    title: "Giao nhanh 2H nội thành",
    subtitle: "Miễn phí vận chuyển toàn quốc",
  },
  {
    icon: RotateCcw,
    title: "Đổi mới 30 ngày",
    subtitle: "1 đổi 1 ngay nếu có lỗi nhà sản xuất",
  },
];

const FEATURED_BRANDS = [
  "Apple",
  "ASUS",
  "Acer",
  "Lenovo",
  "MSI",
  "Sony",
  "Logitech",
  "Keychron",
  "LG",
  "Dell",
];

export function HeroBentoSection({ featuredPicks }: HeroBentoSectionProps) {
  const picks = featuredPicks.slice(0, 2);

  return (
    <section aria-label="Tiêu điểm thiết bị TECHGEAR" className="space-y-4">
      {/* Asymmetric 8/4 Editorial Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left 8 Columns: Campaign Showcase with Optical Framing */}
        <div className="lg:col-span-8 flex flex-col">
          <HeroBannerCarousel />
        </div>

        {/* Right 4 Columns: 2 Elevated Real-DB Hardware Spotlight Cards */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          <div className="flex items-center justify-between px-0.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[var(--accent-brand)]">
              <Flame className="w-4 h-4" />
              <span>Tiêu điểm hôm nay</span>
            </div>
            <Link
              href="/shop"
              className="text-xs font-semibold text-[var(--ink-secondary)] hover:text-[var(--accent-brand)] transition-colors"
            >
              Xem toàn bộ →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 flex-1">
            {picks.map((item, idx) => (
              <Link
                key={item.id}
                href={`/products/${item.id}`}
                className="tg-card-interactive group flex items-center gap-3.5 p-3.5 rounded-xl flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-brand)]"
              >
                <div className="relative w-28 h-28 xl:w-32 xl:h-32 shrink-0 rounded-xl bg-gradient-to-b from-white to-slate-50 p-2.5 ring-1 ring-slate-200/70 flex items-center justify-center overflow-hidden">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-contain transition-transform duration-300 ease-out group-hover:scale-105"
                    />
                  ) : (
                    <span className="text-[10px] font-bold text-[var(--ink-secondary)]">
                      TECHGEAR
                    </span>
                  )}
                  <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[var(--bg-obsidian)] text-white font-mono text-[9px] font-bold leading-none">
                    0{idx + 1}
                  </span>
                </div>

                <div className="min-w-0 flex-1 flex flex-col justify-between h-full py-0.5">
                  <div>
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[var(--accent-brand-soft)] text-[var(--accent-brand)] mb-1">
                      {item.category?.name || "Mới về"}
                    </span>
                    <h3 className="font-display text-[14.5px] xl:text-[15.5px] font-bold text-[var(--ink-primary)] line-clamp-1 leading-snug group-hover:text-[var(--accent-brand)] transition-colors duration-150">
                      {item.name}
                    </h3>
                    <p className="text-xs text-[var(--ink-secondary)] line-clamp-2 mt-1 leading-relaxed">
                      {getProductSpecSummary(item)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="font-display text-[16px] xl:text-[17px] font-extrabold text-[var(--accent-brand)] tabular-nums">
                      {formatVndPrice(item.price)}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[var(--ink-secondary)] group-hover:text-[var(--ink-primary)] transition-colors">
                      Xem ngay
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* 4-Column Optical Retail Trust Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {TRUST_GUARANTEES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="tg-card flex items-center gap-3 px-4 py-3 rounded-xl"
            >
              <div className="w-9 h-9 rounded-lg bg-[var(--bg-subtle)] text-[var(--ink-primary)] flex items-center justify-center shrink-0 ring-1 ring-slate-900/5">
                <Icon className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <div className="font-display text-xs sm:text-[13px] font-bold text-[var(--ink-primary)] truncate">
                  {item.title}
                </div>
                <div className="text-[11px] text-[var(--ink-secondary)] truncate">
                  {item.subtitle}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Brand Quick-Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 hide-scrollbar">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-secondary)] shrink-0 pr-1">
          Thương hiệu:
        </span>
        {FEATURED_BRANDS.map((brand) => (
          <Link
            key={brand}
            href={`/search?q=${encodeURIComponent(brand)}`}
            className="tg-press px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[var(--bg-surface)] text-[var(--ink-primary)] ring-1 ring-slate-900/8 hover:ring-[var(--accent-brand)] hover:text-[var(--accent-brand)] hover:bg-[var(--accent-brand-soft)]/50 shrink-0 shadow-2xs"
          >
            {brand}
          </Link>
        ))}
      </div>
    </section>
  );
}
