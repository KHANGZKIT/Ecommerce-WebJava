"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, AlertCircle, Clock, Info, Loader2, Zap } from "lucide-react";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { formatVndPrice } from "@/components/product/ProductCard";
import { getOrderByIdApi } from "@/lib/api/orders";
import { fetchApi } from "@/lib/api/client";
import { OrderDto, OrderStatus } from "@/types/order";

function resolveOrderId(searchParams: URLSearchParams): string | null {
  const allOrderIds = searchParams.getAll("orderId");
  for (const id of allOrderIds) {
    const trimmed = id.trim();
    if (/^\d+$/.test(trimmed)) return trimmed;
    const match = trimmed.match(/^TG_ORD_(\d+)/i);
    if (match) return match[1];
  }
  const extraData = searchParams.get("extraData");
  if (extraData) {
    const match = extraData.match(/orderId=(\d+)/i);
    if (match) return match[1];
  }
  return null;
}

function PaymentResultContent() {
  const searchParams = useSearchParams();

  const orderIdParam = resolveOrderId(searchParams);
  const rawStatus = searchParams.get("status")?.trim().toUpperCase() ?? null;
  const totalAmountParam = searchParams.get("totalAmount")?.trim() ?? null;

  const [order, setOrder] = useState<OrderDto | null>(null);
  const [isVerifying, setIsVerifying] = useState<boolean>(Boolean(orderIdParam));
  const [isDemoPaying, setIsDemoPaying] = useState<boolean>(false);
  const [demoError, setDemoError] = useState<string | null>(null);

  const handleDemoConfirm = async () => {
    if (!orderIdParam || isDemoPaying) return;
    setIsDemoPaying(true);
    setDemoError(null);
    try {
      await fetchApi(`/api/v1/payments/demo/confirm/${orderIdParam}`, {
        method: "POST",
      });
      const updated = await getOrderByIdApi(orderIdParam);
      setOrder(updated);
    } catch (err: unknown) {
      setDemoError(
        err instanceof Error
          ? err.message
          : "Không thể xác nhận thanh toán nhanh. Hãy đảm bảo payment-service đã cập nhật bản mới."
      );
    } finally {
      setIsDemoPaying(false);
    }
  };

  useEffect(() => {
    if (!orderIdParam) {
      setIsVerifying(false);
      return;
    }

    let isMounted = true;
    let timeoutId: NodeJS.Timeout | null = null;

    const checkOrderStatus = async (attempt: number) => {
      try {
        if (attempt === 0 || attempt === 2) {
          try {
            await fetchApi(`/api/v1/payments/momo/sync/${orderIdParam}`, {
              method: "POST",
            });
          } catch {}
        }

        const orderData = await getOrderByIdApi(orderIdParam);
        if (!isMounted) return;

        setOrder(orderData);

        if (orderData.status === "PENDING" && attempt < 5) {
          timeoutId = setTimeout(() => {
            if (isMounted) checkOrderStatus(attempt + 1);
          }, 1500);
        } else {
          setIsVerifying(false);
        }
      } catch {
        if (!isMounted) return;
        setIsVerifying(false);
      }
    };

    checkOrderStatus(0);

    return () => {
      isMounted = false;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [orderIdParam]);

  const effectiveStatus: OrderStatus | string = order
    ? order.status
    : rawStatus && rawStatus !== "CONFIRMED"
    ? rawStatus
    : "PAYMENT_UNKNOWN";

  const effectiveAmount = order
    ? order.totalAmount
    : totalAmountParam
    ? Number(totalAmountParam)
    : null;

  const formattedAmount =
    effectiveAmount !== null && !isNaN(effectiveAmount) && effectiveAmount > 0
      ? formatVndPrice(effectiveAmount)
      : null;

  if (isVerifying) {
    return (
      <div className="tg-card p-8 sm:p-10 max-w-xl mx-auto my-8 text-center" aria-live="polite">
        <div className="w-16 h-16 rounded-[2px] bg-[var(--surface-ice)] border border-[var(--hairline)] flex items-center justify-center mx-auto mb-5 text-[var(--brand)]">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
        <h1 className="font-display text-xl font-extrabold text-[var(--ink)] mb-2">
          Đang xác thực giao dịch với TechGear...
        </h1>
        <p className="text-xs sm:text-sm text-[var(--ink-muted)] mb-5">
          Hệ thống đang đồng bộ kết quả thanh toán từ cổng MoMo vào cơ sở dữ liệu. Vui lòng chờ giây lát.
        </p>
        <div className="h-1.5 w-48 bg-[var(--surface-step)] rounded-[2px] mx-auto overflow-hidden">
          <div className="h-full bg-[var(--brand)] rounded-[2px] animate-pulse w-3/4" />
        </div>
      </div>
    );
  }

  if (
    orderIdParam &&
    (effectiveStatus === "CONFIRMED" || effectiveStatus === "CONFIRMED_CART_CLEAR_PENDING")
  ) {
    return (
      <div className="tg-card p-6 sm:p-10 text-center max-w-xl mx-auto my-8" aria-live="polite">
        <div className="w-16 h-16 rounded-[2px] bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-5 text-emerald-600">
          <Check className="w-8 h-8 stroke-[2.5]" />
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] mb-2">
          Đặt hàng thành công!
        </h1>
        <p className="text-sm text-[var(--ink-muted)] mb-6">
          Giao dịch thanh toán đã hoàn tất và được hệ thống TechGear xác nhận.
        </p>

        <div className="bg-[#F5F5F5] border border-[#E5E5E5] rounded-[8px] p-5 text-left mb-6 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--ink-muted)] font-semibold">Mã đơn hàng</span>
            <span className="font-mono text-sm font-bold text-[var(--ink)]">
              #{orderIdParam}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--ink-muted)] font-semibold">Trạng thái</span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[2px] bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700">
              Đã xác nhận
            </span>
          </div>

          {order?.paymentTransactionId && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--ink-muted)] font-semibold">Mã giao dịch</span>
              <span className="font-mono text-xs font-medium text-[var(--ink)] truncate max-w-[220px]">
                {order.paymentTransactionId}
              </span>
            </div>
          )}

          {formattedAmount && (
            <>
              <div className="border-t border-[var(--hairline)] my-2" />
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-bold text-[var(--ink)]">Tổng thanh toán</span>
                <span className="text-xl font-extrabold text-[var(--brand)] tabular-nums">
                  {formattedAmount}
                </span>
              </div>
            </>
          )}
        </div>

        <div className="space-y-3">
          <Link
            href={`/orders/${orderIdParam}`}
            className="tg-press flex items-center justify-center w-full h-12 rounded-[6px] bg-[#C10007] hover:bg-[#9F0712] text-white text-sm font-bold"
          >
            Xem chi tiết đơn hàng
          </Link>
          <Link
            href="/shop"
            className="tg-press flex items-center justify-center w-full h-11 rounded-[6px] bg-white hover:bg-[#F5F5F5] border border-[#D9D9D9] text-[#1A1A1A] text-sm font-semibold"
          >
            Tiếp tục mua sắm
          </Link>
        </div>
      </div>
    );
  }

  if (
    orderIdParam &&
    (effectiveStatus === "PAYMENT_FAILED" || effectiveStatus === "CANCELLED")
  ) {
    return (
      <div className="tg-card p-6 sm:p-10 text-center max-w-xl mx-auto my-8" aria-live="polite">
        <div className="w-16 h-16 rounded-[2px] bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto mb-5 text-rose-600">
          <AlertCircle className="w-8 h-8" />
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] mb-2">
          Thanh toán không thành công
        </h1>
        <p className="text-sm text-[var(--ink-muted)] mb-6">
          Giao dịch thanh toán chưa hoàn tất hoặc đã bị hủy trên cổng MoMo.
        </p>

        <div className="bg-[#F5F5F5] border border-[#E5E5E5] rounded-[8px] p-5 text-left mb-6 space-y-2">
          <div className="flex items-center justify-between text-xs pb-2 border-b border-[var(--hairline)]">
            <span className="text-[var(--ink-muted)] font-semibold">Mã đơn hàng</span>
            <span className="font-mono text-xs font-bold text-[var(--ink)]">
              #{orderIdParam}
            </span>
          </div>
          <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
            Hệ thống đã an toàn hoàn trả tồn kho đã giữ. Bạn có thể thử lại thanh toán bất cứ lúc nào.
          </p>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={handleDemoConfirm}
            disabled={isDemoPaying}
            className="tg-press flex items-center justify-center gap-2 w-full h-11 rounded-[6px] bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            <Zap className="w-4 h-4 text-amber-600" />
            {isDemoPaying ? "Đang xác nhận..." : "Xác nhận thanh toán nhanh (Test Demo)"}
          </button>
          {demoError && <p className="text-xs text-rose-600">{demoError}</p>}
          <Link
            href="/checkout"
            className="tg-press flex items-center justify-center w-full h-12 rounded-[6px] bg-[#C10007] hover:bg-[#9F0712] text-white text-sm font-bold"
          >
            Thử lại thanh toán
          </Link>
          <Link
            href="/cart"
            className="tg-press flex items-center justify-center w-full h-11 rounded-[6px] bg-white hover:bg-[#F5F5F5] border border-[#D9D9D9] text-[#1A1A1A] text-sm font-semibold"
          >
            Quay lại giỏ hàng
          </Link>
        </div>
      </div>
    );
  }

  if (orderIdParam && effectiveStatus === "PENDING") {
    return (
      <div className="tg-card p-6 sm:p-10 text-center max-w-xl mx-auto my-8" aria-live="polite">
        <div className="w-16 h-16 rounded-[2px] bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto mb-5 text-amber-600">
          <Clock className="w-8 h-8" />
        </div>

        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--ink)] mb-2">
          Đơn hàng đang chờ thanh toán
        </h1>
        <p className="text-sm text-[var(--ink-muted)] mb-6">
          Chúng tôi đang chờ xác nhận thanh toán từ ứng dụng MoMo của bạn.
        </p>

        <div className="bg-amber-50 border border-amber-200 rounded-[8px] p-5 text-left mb-6 space-y-2">
          <div className="font-mono text-xs font-bold text-[var(--ink)]">
            Đơn hàng #{orderIdParam}
          </div>
          <p className="text-xs text-amber-800 leading-relaxed">
            Nếu bạn đã hoàn tất trên ứng dụng MoMo, trạng thái sẽ tự động cập nhật trong mục Đơn hàng sau ít phút.
          </p>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={handleDemoConfirm}
            disabled={isDemoPaying}
            className="tg-press flex items-center justify-center gap-2 w-full h-11 rounded-[6px] bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            <Zap className="w-4 h-4 text-amber-600" />
            {isDemoPaying ? "Đang xác nhận..." : "Xác nhận thanh toán nhanh (Test Demo)"}
          </button>
          {demoError && <p className="text-xs text-rose-600">{demoError}</p>}
          <Link
            href={`/orders/${orderIdParam}`}
            className="tg-press flex items-center justify-center w-full h-12 rounded-[6px] bg-[#C10007] hover:bg-[#9F0712] text-white text-sm font-bold"
          >
            Kiểm tra trạng thái đơn hàng
          </Link>
          <Link
            href="/shop"
            className="tg-press flex items-center justify-center w-full h-11 rounded-[6px] bg-white hover:bg-[#F5F5F5] border border-[#D9D9D9] text-[#1A1A1A] text-sm font-semibold"
          >
            Tiếp tục mua sắm
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="tg-card p-6 sm:p-10 text-center max-w-xl mx-auto my-8" aria-live="polite">
      <div className="w-16 h-16 rounded-[2px] bg-[var(--surface-ice)] border border-[var(--hairline)] flex items-center justify-center mx-auto mb-5 text-[var(--brand)]">
        <Info className="w-8 h-8" />
      </div>
      <h1 className="font-display text-2xl font-extrabold text-[var(--ink)] mb-2">
        Thông tin giao dịch không hợp lệ
      </h1>
      <p className="text-sm text-[var(--ink-muted)] mb-6">
        Không tìm thấy thông tin đơn hàng hợp lệ cần xác minh.
      </p>
      <div className="space-y-3">
        <Link
          href="/orders"
          className="tg-press flex items-center justify-center w-full h-12 rounded-[6px] bg-[#C10007] hover:bg-[#9F0712] text-white text-sm font-bold"
        >
          Xem danh sách đơn hàng
        </Link>
        <Link
          href="/shop"
          className="tg-press flex items-center justify-center w-full h-11 rounded-[6px] bg-white hover:bg-[#F5F5F5] border border-[#D9D9D9] text-[#1A1A1A] text-sm font-semibold"
        >
          Quay lại cửa hàng
        </Link>
      </div>
    </div>
  );
}

export default function PaymentResultPage() {
  return (
    <CustomerShell>
      <Suspense
        fallback={
          <div className="tg-card p-10 max-w-xl mx-auto my-8 animate-pulse h-80" />
        }
      >
        <PaymentResultContent />
      </Suspense>
    </CustomerShell>
  );
}
