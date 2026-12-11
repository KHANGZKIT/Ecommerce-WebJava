"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ShoppingCart, Check, Loader2, Sparkles, ShieldCheck, Cpu } from "lucide-react";
import { ProductDto } from "@/types/catalog";
import { formatVndPrice } from "@/components/product/ProductCard";
import { extractSpecChips, getProductSpecSummary } from "@/lib/formatProduct";
import { addToCartApi } from "@/lib/api/cart";
import { useAuth } from "@/features/auth/AuthContext";
import { SurfaceReveal } from "@/components/ui/MotionPrimitives";

interface HardwareSpotlightBandProps {
  flagshipProducts: ProductDto[];
}

export function HardwareSpotlightBand({ flagshipProducts }: HardwareSpotlightBandProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [addingId, setAddingId] = useState<number | null>(null);
  const [addedId, setAddedId] = useState<number | null>(null);

  const items = flagshipProducts.slice(0, 3);
  if (items.length === 0) return null;

  const handleQuickAdd = async (e: React.MouseEvent, product: ProductDto) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stockQuantity <= 0 || addingId === product.id) return;
    if (!isAuthenticated) {
      router.push(`/login?redirect=/products/${product.id}`);
      return;
    }
    setAddingId(product.id);
    try {
      await addToCartApi({ productId: product.id, quantity: 1 });
      setAddedId(product.id);
      window.dispatchEvent(new Event("techgear:cart-updated"));
      setTimeout(() => setAddedId((curr) => (curr === product.id ? null : curr)), 1800);
    } catch {
      router.push(`/products/${product.id}`);
    } finally {
      setAddingId(null);
    }
  };

  return (
    <SurfaceReveal>
      <section
        aria-label="Bộ sưu tập phần cứng Flagship TECHGEAR"
        className="tg-obsidian-stage relative rounded-2xl overflow-hidden px-5 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-10 text-white"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-center">
          {/* Left 5 Columns: Editorial Hardware Direction & Real Retail Proof */}
          <div className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/[0.12] text-[11px] font-bold uppercase tracking-widest text-rose-300">
              <Sparkles className="w-3.5 h-3.5 text-[#E11D48]" />
              <span>TECHGEAR FLAGSHIP SERIES</span>
            </div>

            <div className="space-y-2.5">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight leading-[1.15] text-white">
                Thiết bị hiệu năng cao cho{" "}
                <span className="text-[#FB7185]">Setup chuẩn chuyên gia</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md">
                Tuyển chọn các cấu hình đầu bảng từ Apple, ASUS, LG, Sony và Keychron — kiểm định nguyên seal VAT, sẵn hàng giao hỏa tốc 2 giờ tại Hà Nội.
              </p>
            </div>

            {/* 3 Crisp Hardware Retail Metrics */}
            <div className="grid grid-cols-3 gap-3 pt-1 border-t border-white/10">
              <div className="pt-3">
                <div className="font-display text-lg sm:text-xl font-extrabold text-white tabular-nums">
                  450+
                </div>
                <div className="text-[11px] text-slate-400">Mẫu sẵn kho</div>
              </div>
              <div className="pt-3 border-l border-white/10 pl-3">
                <div className="font-display text-lg sm:text-xl font-extrabold text-white tabular-nums">
                  30 ngày
                </div>
                <div className="text-[11px] text-slate-400">Đổi mới 1–1</div>
              </div>
              <div className="pt-3 border-l border-white/10 pl-3">
                <div className="font-display text-lg sm:text-xl font-extrabold text-[#FB7185] tabular-nums">
                  0%
                </div>
                <div className="text-[11px] text-slate-400">Trả góp MoMo</div>
              </div>
            </div>

            {/* Dual CTA */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href="/shop?sort=price,desc"
                className="tg-press inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-[var(--accent-brand)] hover:bg-[var(--accent-brand-hover)] text-white text-xs sm:text-sm font-bold"
              >
                <span>Khám phá Flagship</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/category/1"
                className="tg-press inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-100 border border-white/12 text-xs sm:text-sm font-semibold"
              >
                <span>Laptop cao cấp</span>
              </Link>
            </div>
          </div>

          {/* Right 7 Columns: 3 Real Flagship Products from PostgreSQL */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {items.map((product, idx) => {
              const chips = extractSpecChips(product).slice(0, 2);
              const isAdding = addingId === product.id;
              const isAdded = addedId === product.id;

              return (
                <div
                  key={product.id}
                  className="tg-obsidian-card group flex flex-col rounded-xl overflow-hidden"
                >
                  <Link
                    href={`/products/${product.id}`}
                    className="flex flex-col flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D48]"
                  >
                    {/* Luminous White Product Stage */}
                    <div className="relative aspect-[4/3] w-full bg-white p-3.5 flex items-center justify-center overflow-hidden">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          loading="lazy"
                          className="w-full h-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.05]"
                        />
                      ) : (
                        <Cpu className="w-8 h-8 text-slate-400" />
                      )}

                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-[#0B1120]/90 text-white font-mono text-[10px] font-bold tracking-wider">
                        #0{idx + 1}
                      </span>
                    </div>

                    {/* Dark Card Metadata */}
                    <div className="p-3.5 flex-1 flex flex-col">
                      <div className="flex items-center justify-between text-[10.5px] text-slate-400 mb-1">
                        <span className="truncate font-semibold text-rose-300/90">
                          {product.category?.name || "Flagship"}
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-emerald-400 shrink-0">
                          <ShieldCheck className="w-3 h-3" />
                          VAT
                        </span>
                      </div>

                      <h3 className="font-display text-[13px] font-bold text-white line-clamp-2 min-h-[36px] leading-snug group-hover:text-rose-300 transition-colors">
                        {product.name}
                      </h3>

                      {chips.length > 0 ? (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {chips.map((c) => (
                            <span
                              key={c}
                              className="px-1.5 py-0.5 rounded bg-white/[0.08] text-slate-300 text-[10px] font-medium truncate max-w-full"
                            >
                              {c}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-1.5 text-[11px] text-slate-400 line-clamp-1">
                          {getProductSpecSummary(product)}
                        </p>
                      )}
                    </div>
                  </Link>

                  {/* Price & Quick-Add Bar */}
                  <div className="px-3.5 pb-3.5 pt-1 flex items-center justify-between gap-2 border-t border-white/[0.07]">
                    <span className="font-display text-[14.5px] font-extrabold text-[#FB7185] tabular-nums tracking-tight">
                      {formatVndPrice(product.price)}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => handleQuickAdd(e, product)}
                      disabled={product.stockQuantity <= 0 || isAdding}
                      aria-label={`Thêm ${product.name} vào giỏ hàng`}
                      className={`tg-press inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer disabled:opacity-40 ${
                        isAdded
                          ? "bg-emerald-600 text-white"
                          : "bg-white/[0.1] text-white hover:bg-[var(--accent-brand)]"
                      }`}
                    >
                      {isAdding ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Đã thêm</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>+ Giỏ</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </SurfaceReveal>
  );
}
