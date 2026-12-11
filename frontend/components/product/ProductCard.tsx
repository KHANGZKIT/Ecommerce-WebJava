"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  Check,
  Loader2,
  Cpu,
  Monitor,
  HardDrive,
  MemoryStick,
  CircuitBoard,
  Plus,
  Star,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { ProductDto } from "@/types/catalog";
import { addToCartApi } from "@/lib/api/cart";
import {
  extractGearvnSpecs,
  getRetailDiscountInfo,
  HardwareSpecItem,
} from "@/lib/formatProduct";
import { useAuth } from "@/features/auth/AuthContext";
import { useCompare } from "@/components/catalog/CompareContext";

interface ProductCardProps {
  product: ProductDto;
  flashSale?: boolean;
}

export function formatVndPrice(price: number): string {
  return new Intl.NumberFormat("vi-VN").format(price) + "₫";
}

function formatNumberVi(price: number): string {
  return new Intl.NumberFormat("vi-VN").format(price);
}

function SpecIcon({ kind }: { kind: HardwareSpecItem["kind"] }) {
  const cls = "w-3 h-3 text-[#666666] shrink-0";
  switch (kind) {
    case "cpu":
      return <Cpu className={cls} />;
    case "gpu":
      return <CircuitBoard className={cls} />;
    case "ram":
      return <MemoryStick className={cls} />;
    case "ssd":
      return <HardDrive className={cls} />;
    case "screen":
      return <Monitor className={cls} />;
    default:
      return <Cpu className={cls} />;
  }
}

export function ProductCard({ product, flashSale = false }: ProductCardProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { isSelected, toggleItem } = useCompare();

  const [imgFailed, setImgFailed] = useState<boolean>(false);
  const [adding, setAdding] = useState<boolean>(false);
  const [added, setAdded] = useState<boolean>(false);

  const hasValidImage = Boolean(product.imageUrl && !imgFailed);
  const inStock = product.stockQuantity > 0;
  const specs = extractGearvnSpecs(product);
  const compared = isSelected(product.id);
  const { discountPct, originalPrice } = getRetailDiscountInfo(
    product.id,
    product.price
  );
  const showDiscount = product.price >= 500_000;

  const handleQuickAdd = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock || adding) return;
    if (!isAuthenticated) {
      toast.info("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng");
      router.push(`/login?redirect=/products/${product.id}`);
      return;
    }
    setAdding(true);
    try {
      await addToCartApi({ productId: product.id, quantity: 1 });
      setAdded(true);
      toast.success("Đã thêm vào giỏ hàng", {
        description: product.name,
      });
      window.dispatchEvent(new Event("techgear:cart-updated"));
      setTimeout(() => setAdded(false), 1800);
    } catch {
      router.push(`/products/${product.id}`);
    } finally {
      setAdding(false);
    }
  };

  const handleToggleCompare = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    toggleItem({
      id: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl || undefined,
      categoryName: product.category?.name,
      categoryId: product.category?.id,
    });
    if (!compared) {
      toast.success("Đã thêm vào danh sách so sánh", {
        description: product.name,
      });
    }
  };

  return (
    <article className="tg-card-interactive group relative flex flex-col h-full bg-white select-none overflow-hidden">
      {/* 1. Image Stage + Top-Left Red Discount Badge (Exact GearVN) */}
      <div className="relative aspect-[4/3] w-full bg-white overflow-hidden">
        <Link
          href={`/products/${product.id}`}
          className="w-full h-full p-3.5 flex items-center justify-center"
        >
          {hasValidImage ? (
            <img
              src={product.imageUrl!}
              alt={product.name}
              className="w-full h-full object-contain transition-transform duration-200 ease-out group-hover:scale-[1.04]"
              loading="lazy"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div className="w-full h-full rounded-[6px] bg-[#F5F5F5] flex flex-col items-center justify-center text-center">
              <Cpu className="w-6 h-6 text-[#999999] mb-1" />
              <span className="text-[11px] font-semibold text-[#8C8C8C]">
                TECHGEAR
              </span>
            </div>
          )}
        </Link>

        {/* Top-left Discount Tag (Single clear discount indicator per card) */}
        {!inStock ? (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-[4px] bg-[#0A0A0A] text-white text-[11px] font-bold">
            Hết hàng
          </span>
        ) : showDiscount ? (
          <span
            className={`absolute top-2 left-2 px-2 py-0.5 rounded-[4px] text-[11px] font-bold tabular-nums ${
              flashSale
                ? "bg-[#C10007] text-white shadow-xs"
                : "bg-[#FEF2F2] text-[#C10007] border border-[#FECACA]"
            }`}
          >
            {flashSale
              ? `-${Math.min(discountPct + 12, 35)}%`
              : `Giảm ${discountPct}%`}
          </span>
        ) : null}
      </div>

      {/* 2. Content Body */}
      <div className="flex-1 flex flex-col px-3 pb-3 pt-1">
        {/* Subtle Fast-Delivery Micro-Badge (keeps red visual budget focused on price) */}
        {inStock && (
          <div className="mb-1.5">
            <span className="inline-flex items-center gap-1 px-1.5 py-[2px] rounded-[4px] bg-[#F5F5F5] border border-[#E5E5E5] text-[#404040] text-[10px] font-bold uppercase tracking-wide">
              <Truck className="w-3 h-3 text-[#C10007]" />
              <span>Giao nhanh 2H</span>
            </span>
          </div>
        )}

        {/* Title (2-3 lines, crisp GearVN dark ink) */}
        <Link href={`/products/${product.id}`} className="block mb-2">
          <h3 className="text-[13px] font-semibold text-[#262626] line-clamp-2 leading-[1.38] min-h-[36px] group-hover:text-[#C10007] transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* 3. ICONIC GEARVN #F5F5F5 GRAY HARDWARE SPEC BOX */}
        <div className="rounded-[6px] bg-[#F5F5F5] px-2 py-1.5 mb-2.5 flex flex-wrap gap-x-2.5 gap-y-1 min-h-[44px] content-start">
          {specs.map((spec, idx) => (
            <span
              key={`${spec.kind}-${idx}`}
              className="inline-flex items-center gap-1 text-[11px] text-[#525252] font-medium leading-tight"
            >
              <SpecIcon kind={spec.kind} />
              <span className="truncate max-w-[110px]">{spec.label}</span>
            </span>
          ))}
        </div>

        {/* 4. Pricing Block (Clean Strikethrough MSRP + Bold #C10007 Focal Price) */}
        <div className="mt-auto">
          {showDiscount && (
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="text-[11.5px] text-[#8C8C8C] line-through tabular-nums">
                {formatNumberVi(originalPrice)}₫
              </span>
            </div>
          )}

          <div
            className={`text-[15.5px] sm:text-[16px] font-extrabold tracking-tight tabular-nums leading-tight ${
              inStock ? "text-[#C10007]" : "text-[#8C8C8C]"
            }`}
          >
            {formatNumberVi(product.price)}₫
          </div>

          {/* 5. Blue Promo Pill matching GearVN */}
          <div className="mt-2 px-2 py-1 rounded-[4px] bg-[#EFF6FF] text-[#155DFC] text-[10.5px] font-semibold truncate">
            {flashSale
              ? "Deal Flash Sale · Quà tặng chính hãng"
              : "Trả góp 0% · Bảo hành chính hãng"}
          </div>

          {/* 6. Rating + Compare + Quick Add Row */}
          <div className="mt-2.5 pt-2 border-t border-[#F0F0F0] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleToggleCompare}
              aria-pressed={compared}
              className={`inline-flex items-center gap-1 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                compared
                  ? "text-[#C10007]"
                  : "text-[#155DFC] hover:text-[#C10007]"
              }`}
            >
              {compared ? (
                <>
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Đã so sánh</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Thêm vào so sánh</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#525252] tabular-nums">
                <Star className="w-3 h-3 fill-[#F59E0B] text-[#F59E0B]" />
                4.9
              </span>

              <button
                type="button"
                onClick={handleQuickAdd}
                disabled={!inStock || adding}
                aria-label={`Thêm ${product.name} vào giỏ hàng`}
                title={inStock ? "Thêm nhanh vào giỏ" : "Hết hàng"}
                className={`tg-press w-7 h-7 rounded-[4px] flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors ${
                  added
                    ? "bg-[#16A34A] text-white"
                    : "bg-[#F5F5F5] text-[#262626] border border-[#E5E5E5] hover:bg-[#C10007] hover:text-white hover:border-[#C10007]"
                }`}
              >
                {adding ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : added ? (
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                ) : (
                  <ShoppingCart className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
