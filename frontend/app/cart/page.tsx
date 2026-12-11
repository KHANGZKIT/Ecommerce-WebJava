"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Trash2, Minus, Plus, ArrowRight, ArrowLeft, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { ProtectedRoute } from "@/features/auth/AuthGuard";
import { formatVndPrice } from "@/components/product/ProductCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState, ErrorState } from "@/components/ui/FeedbackStates";
import {
  getCartApi,
  updateCartItemQuantityApi,
  removeCartItemApi,
  clearCartApi,
} from "@/lib/api/cart";
import { ApiError } from "@/lib/api/client";
import { CartDto, CartItemDto } from "@/types/cart";

function CartContent() {
  const [cart, setCart] = useState<CartDto | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);

  const [busyItemId, setBusyItemId] = useState<number | null>(null);
  const [isClearing, setIsClearing] = useState<boolean>(false);
  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);

  const loadCart = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getCartApi();
      setCart(data);
    } catch (err: unknown) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
          ? err.message
          : "Không thể tải thông tin giỏ hàng.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const handleUpdateQuantity = async (item: CartItemDto, newQuantity: number) => {
    const itemId = item.id ?? item.productId;
    if (busyItemId !== null || isClearing) return;
    if (newQuantity < 0 || newQuantity > 9999) return;

    setBusyItemId(itemId);
    setMutationError(null);

    try {
      const updatedCart = await updateCartItemQuantityApi(itemId, {
        quantity: newQuantity,
      });
      setCart(updatedCart);
      window.dispatchEvent(new Event("techgear:cart-updated"));
    } catch (err: unknown) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
          ? err.message
          : "Không thể cập nhật số lượng.";
      setMutationError(msg);
      toast.error(msg);
    } finally {
      setBusyItemId(null);
    }
  };

  const handleRemoveItem = async (item: CartItemDto) => {
    const itemId = item.id ?? item.productId;
    if (busyItemId !== null || isClearing) return;

    setBusyItemId(itemId);
    setMutationError(null);

    try {
      const updatedCart = await removeCartItemApi(itemId);
      setCart(updatedCart);
      window.dispatchEvent(new Event("techgear:cart-updated"));
      toast.success("Đã xóa sản phẩm khỏi giỏ hàng");
    } catch (err: unknown) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
          ? err.message
          : "Không thể xóa sản phẩm khỏi giỏ hàng.";
      setMutationError(msg);
      toast.error(msg);
    } finally {
      setBusyItemId(null);
    }
  };

  const handleClearCart = async () => {
    if (isClearing || busyItemId !== null) return;

    setIsClearing(true);
    setMutationError(null);

    try {
      await clearCartApi();
      setCart({
        userId: cart?.userId || 0,
        items: [],
        totalPrice: 0,
        itemCount: 0,
      });
      setShowClearConfirm(false);
      window.dispatchEvent(new Event("techgear:cart-updated"));
      toast.success("Đã xóa toàn bộ giỏ hàng");
    } catch (err: unknown) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
          ? err.message
          : "Không thể xóa giỏ hàng.";
      setMutationError(msg);
      toast.error(msg);
    } finally {
      setIsClearing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-52 bg-[var(--surface-step)] rounded-xl" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-32 tg-card p-5 flex gap-4">
                <div className="w-20 h-20 bg-[var(--surface-ice)] rounded-xl" />
                <div className="flex-1 space-y-2.5">
                  <div className="h-4 w-56 bg-[var(--surface-step)] rounded-md" />
                  <div className="h-3 w-28 bg-[var(--surface-step)] rounded-md" />
                  <div className="h-4 w-36 bg-[var(--surface-step)] rounded-md" />
                </div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-4 h-72 tg-card p-6" />
        </div>
      </div>
    );
  }

  if (error || !cart) {
    return (
      <div>
        <Breadcrumbs items={[{ label: "Giỏ hàng", href: "/cart", isCurrent: true }]} />
        <div className="my-10">
          <ErrorState
            title="Không thể tải giỏ hàng"
            message={error || "Đã xảy ra lỗi khi lấy thông tin giỏ hàng."}
            onRetry={loadCart}
          />
        </div>
      </div>
    );
  }

  const items = cart.items || [];
  const itemCount = items.length;
  const totalPrice = cart.totalPrice || 0;

  if (itemCount === 0) {
    return (
      <div>
        <Breadcrumbs items={[{ label: "Giỏ hàng", href: "/cart", isCurrent: true }]} />
        <div className="my-10">
          <EmptyState
            title="Giỏ hàng của bạn đang trống"
            message="Hãy khám phá bộ sưu tập thiết bị công nghệ chính hãng mới nhất tại TechGear."
            actionLabel="Khám phá sản phẩm ngay"
            onAction={() => (window.location.href = "/shop")}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <Breadcrumbs items={[{ label: "Giỏ hàng", href: "/cart", isCurrent: true }]} />

      {/* Header */}
      <div className="pb-5 border-b border-[var(--hairline)] mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
            Giỏ hàng của bạn
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
            Bạn đang có <span className="font-bold text-[var(--ink)]">{itemCount}</span> dòng sản phẩm sẵn sàng thanh toán.
          </p>
        </div>

        <div>
          {showClearConfirm ? (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-rose-600 font-semibold">Xóa tất cả?</span>
              <button
                type="button"
                onClick={handleClearCart}
                disabled={isClearing}
                className="bg-[#C10007] text-white px-3 py-1.5 rounded-[6px] font-semibold hover:bg-[#9F0712] cursor-pointer"
              >
                {isClearing ? "Đang xóa..." : "Xác nhận"}
              </button>
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                disabled={isClearing}
                className="bg-[#EEEEEE] text-[#1A1A1A] px-3 py-1.5 rounded-[6px] font-semibold hover:bg-[#E0E0E0] cursor-pointer"
              >
                Hủy
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              disabled={busyItemId !== null || isClearing}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] hover:text-rose-600 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Xóa toàn bộ giỏ hàng
            </button>
          )}
        </div>
      </div>

      {mutationError && (
        <div className="mb-6 p-4 bg-[#FEF2F2] border border-[#FECACA] rounded-[8px] flex items-center justify-between text-xs font-medium text-[#C10007]">
          <span>{mutationError}</span>
          <button
            type="button"
            onClick={() => setMutationError(null)}
            className="font-bold underline cursor-pointer ml-3 shrink-0"
          >
            Đóng
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
        {/* Left: Cart Items */}
        <div className="lg:col-span-8 tg-card divide-y divide-[var(--hairline)] overflow-hidden">
          {items.map((item) => {
            const itemId = item.id ?? item.productId;
            const isItemBusy = busyItemId === itemId || isClearing;

            return (
              <div
                key={itemId}
                className={`p-5 flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between transition-opacity ${
                  isItemBusy ? "opacity-50 pointer-events-none" : "opacity-100"
                }`}
              >
                {/* Thumbnail */}
                <div className="w-20 h-20 bg-[#FAFAFA] border border-[#E5E5E5] rounded-[6px] p-2 flex items-center justify-center shrink-0 overflow-hidden">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.productName}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <span className="font-mono text-[10px] text-[var(--ink-faint)]">
                      TG
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.productId}`}
                    className="text-sm sm:text-base font-bold text-[var(--ink)] hover:text-[var(--brand)] transition-colors line-clamp-2 block mb-1"
                  >
                    {item.productName}
                  </Link>
                  <div className="font-mono text-[11px] text-[var(--ink-faint)] mb-1">
                    SKU: {item.productSku || `TG-${String(item.productId).padStart(5, "0")}`}
                  </div>
                  <div className="text-xs font-semibold text-[var(--ink-muted)] tabular-nums">
                    {formatVndPrice(item.unitPrice)} / sản phẩm
                  </div>
                </div>

                {/* Stepper */}
                <div className="inline-flex items-center border border-[#D9D9D9] rounded-[6px] bg-white h-9 shrink-0 overflow-hidden">
                  <button
                    type="button"
                    aria-label={`Giảm số lượng ${item.productName}`}
                    onClick={() => handleUpdateQuantity(item, item.quantity - 1)}
                    disabled={isItemBusy || item.quantity <= 1}
                    className="w-9 h-full flex items-center justify-center text-[var(--ink)] hover:bg-white disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <div className="w-10 h-full flex items-center justify-center font-mono text-sm font-bold text-[var(--ink)] bg-white border-x border-[var(--hairline)] tabular-nums">
                    {item.quantity}
                  </div>
                  <button
                    type="button"
                    aria-label={`Tăng số lượng ${item.productName}`}
                    onClick={() => handleUpdateQuantity(item, item.quantity + 1)}
                    disabled={isItemBusy || item.quantity >= 9999}
                    className="w-9 h-full flex items-center justify-center text-[var(--ink)] hover:bg-white disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Subtotal & Remove */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--hairline)] gap-1.5">
                  <div className="text-right">
                    <div className="text-[11px] text-[var(--ink-faint)]">Thành tiền</div>
                    <div className="text-base font-extrabold text-[var(--ink)] tabular-nums">
                      {formatVndPrice(item.subtotal || item.unitPrice * item.quantity)}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Xóa ${item.productName} khỏi giỏ`}
                    onClick={() => handleRemoveItem(item)}
                    disabled={isItemBusy}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-muted)] hover:text-rose-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Xóa
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Sticky Summary Card */}
        <div className="lg:col-span-4 lg:sticky lg:top-[136px]">
          <div className="tg-card p-6 space-y-5">
            <h2 className="font-display text-lg font-extrabold text-[var(--ink)] border-b border-[var(--hairline)] pb-3.5">
              Tóm tắt đơn hàng
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center">
                <span className="text-[var(--ink-muted)]">Tạm tính</span>
                <span className="font-bold text-[var(--ink)] tabular-nums">
                  {formatVndPrice(totalPrice)}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-[var(--ink-muted)]">Phí vận chuyển</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-[2px] bg-emerald-50 text-emerald-700 text-xs font-bold">
                  Miễn phí
                </span>
              </div>

              <div className="pt-3.5 border-t border-[var(--hairline)] flex justify-between items-baseline">
                <span className="text-sm font-bold text-[var(--ink)]">Tổng cộng</span>
                <span className="text-2xl font-extrabold text-[var(--brand)] tabular-nums">
                  {formatVndPrice(totalPrice)}
                </span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="tg-press w-full h-12 rounded-[6px] bg-[#C10007] hover:bg-[#9F0712] text-white font-bold uppercase tracking-wide text-sm flex items-center justify-center gap-2"
            >
              <span>Tiến hành thanh toán</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/shop"
              className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--brand)] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Tiếp tục mua sắm
            </Link>

            <div className="pt-4 border-t border-[var(--hairline)] flex items-center gap-2 text-xs text-[var(--ink-muted)]">
              <ShieldCheck className="w-4 h-4 text-[var(--brand)] shrink-0" />
              <span>Thanh toán bảo mật · Chính hãng VAT 100%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CartPage() {
  return (
    <ProtectedRoute>
      <CustomerShell>
        <CartContent />
      </CustomerShell>
    </ProtectedRoute>
  );
}
