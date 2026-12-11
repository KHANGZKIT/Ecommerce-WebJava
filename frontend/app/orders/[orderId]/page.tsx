"use client";

import React, { use, useEffect, useState, useCallback, Suspense } from "react";
import Link from "next/link";
import { AlertCircle, MapPin, CreditCard, Package } from "lucide-react";
import { toast } from "sonner";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { ProtectedRoute } from "@/features/auth/AuthGuard";
import { formatVndPrice } from "@/components/product/ProductCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getOrderByIdApi, cancelOrderApi } from "@/lib/api/orders";
import { ApiError } from "@/lib/api/client";
import { OrderDto } from "@/types/order";

function formatOrderDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
  } catch {
    return dateString;
  }
}

function OrderDetailSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-56 bg-[var(--surface-step)] rounded-xl" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 tg-card h-64" />
        <div className="lg:col-span-4 space-y-5">
          <div className="tg-card h-28" />
          <div className="tg-card h-36" />
        </div>
      </div>
    </div>
  );
}

function OrderDetailContent({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = use(params);

  const [order, setOrder] = useState<OrderDto | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isAccessDenied, setIsAccessDenied] = useState<boolean>(false);
  const [isNotFound, setIsNotFound] = useState<boolean>(false);

  const [showCancelModal, setShowCancelModal] = useState<boolean>(false);
  const [isCancelling, setIsCancelling] = useState<boolean>(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const numericOrderId = Number(orderId);
  const isValidOrderId = !isNaN(numericOrderId) && numericOrderId > 0;

  const fetchOrder = useCallback(async () => {
    if (!isValidOrderId) {
      setIsNotFound(true);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    setIsAccessDenied(false);
    setIsNotFound(false);

    try {
      const data = await getOrderByIdApi(numericOrderId);
      setOrder(data);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        if (err.status === 404) setIsNotFound(true);
        else if (err.status === 403) setIsAccessDenied(true);
        else setError(err.message || "Không thể tải thông tin đơn hàng.");
      } else {
        setError(err instanceof Error ? err.message : "Không thể tải thông tin đơn hàng.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [isValidOrderId, numericOrderId]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  const handleConfirmCancel = async () => {
    if (!order || isCancelling) return;
    setIsCancelling(true);
    setCancelError(null);

    try {
      const updated = await cancelOrderApi(order.id);
      setOrder(updated);
      setShowCancelModal(false);
      toast.success("Đã hủy đơn hàng thành công");
    } catch (err: unknown) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
          ? err.message
          : "Không thể hủy đơn hàng. Vui lòng thử lại sau.";
      setCancelError(msg);
      toast.error(msg);
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) return <OrderDetailSkeleton />;

  if (isNotFound || isAccessDenied || error || !order) {
    return (
      <div className="max-w-md mx-auto py-14 px-6 text-center tg-card my-8">
        <div className="w-14 h-14 mx-auto mb-4 rounded-[8px] bg-[#FEF2F2] text-[#C10007] flex items-center justify-center">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="font-display text-xl font-bold text-[var(--ink)] mb-2">
          {isNotFound
            ? "Không tìm thấy đơn hàng"
            : isAccessDenied
            ? "Không có quyền truy cập"
            : "Không thể tải chi tiết đơn hàng"}
        </h2>
        <p className="text-sm text-[var(--ink-muted)] mb-6">
          {isNotFound
            ? "Đơn hàng bạn yêu cầu không tồn tại trên hệ thống."
            : isAccessDenied
            ? "Bạn không có quyền xem đơn hàng này."
            : error || "Đã xảy ra sự cố kết nối."}
        </p>
        <Link
          href="/orders"
          className="h-10 px-6 text-xs font-bold text-white bg-[#C10007] hover:bg-[#9F0712] rounded-[6px] inline-flex items-center justify-center"
        >
          Quay lại danh sách đơn hàng
        </Link>
      </div>
    );
  }

  const items = order.items || [];
  const canCancel = order.status === "PENDING" || order.status === "CONFIRMED";

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: "Đơn hàng của tôi", href: "/orders" },
          { label: `Đơn hàng #${order.id}`, isCurrent: true },
        ]}
      />

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[var(--hairline)]">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
            Đơn hàng #{order.id}
          </h1>
          <p className="text-xs text-[var(--ink-muted)] mt-1 tabular-nums">
            Đặt lúc {formatOrderDate(order.createdAt)}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <StatusBadge status={order.status} />

          {canCancel && (
            <button
              type="button"
              onClick={() => setShowCancelModal(true)}
              className="h-9 px-4 text-xs font-bold text-[#C10007] border border-[#FECACA] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-[6px] transition-colors cursor-pointer whitespace-nowrap"
            >
              Hủy đơn hàng
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Items */}
        <div className="lg:col-span-8">
          <div className="tg-card overflow-hidden">
            <div className="px-6 py-4 border-b border-[var(--hairline)] bg-[var(--canvas)] flex items-center gap-2 text-xs font-bold text-[var(--ink)]">
              <Package className="w-4 h-4 text-[var(--brand)]" />
              Sản phẩm đã đặt ({items.length})
            </div>

            <div className="divide-y divide-[var(--hairline)]">
              {items.map((item, idx) => (
                <div
                  key={item.id ?? idx}
                  className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="text-base font-bold text-[var(--ink)]">
                      {item.productId ? (
                        <Link
                          href={`/products/${item.productId}`}
                          className="hover:text-[var(--brand)] transition-colors"
                        >
                          {item.productName}
                        </Link>
                      ) : (
                        item.productName
                      )}
                    </div>
                    <div className="font-mono text-xs text-[var(--ink-faint)]">
                      SKU: {item.productSku} · Số lượng: {item.quantity}
                    </div>
                    <div className="text-xs text-[var(--ink-muted)] tabular-nums">
                      Đơn giá: {formatVndPrice(item.unitPrice)}
                    </div>
                  </div>

                  <div className="text-base font-extrabold text-[var(--ink)] sm:text-right tabular-nums whitespace-nowrap">
                    {formatVndPrice(item.subtotal)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Order Metadata */}
        <div className="lg:col-span-4 space-y-5">
          <div className="tg-card p-6 bg-[#FEF2F2] border-[#FECACA]">
            <div className="text-xs font-bold text-[var(--ink-muted)] mb-1.5">
              Tổng tiền đơn hàng
            </div>
            <div className="text-3xl font-extrabold text-[var(--brand)] tabular-nums">
              {formatVndPrice(order.totalAmount)}
            </div>
          </div>

          <div className="tg-card p-6 space-y-4">
            <div className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-[6px] bg-[#FEF2F2] text-[#C10007] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </span>
              <div>
                <div className="text-xs font-bold text-[var(--ink)] mb-1">
                  Địa chỉ giao hàng
                </div>
                <p className="text-sm text-[var(--ink-muted)] leading-relaxed whitespace-pre-line">
                  {order.shippingAddress || "Chưa có địa chỉ giao hàng."}
                </p>
              </div>
            </div>

            {order.notes && order.notes.trim() && (
              <div className="pt-3 border-t border-[var(--hairline)]">
                <div className="text-xs font-bold text-[var(--ink)] mb-1">
                  Ghi chú giao hàng
                </div>
                <p className="text-sm text-[var(--ink-muted)] italic leading-relaxed">
                  {order.notes}
                </p>
              </div>
            )}
          </div>

          <div className="tg-card p-6">
            <div className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-[6px] bg-[#FEF2F2] text-[#C10007] flex items-center justify-center shrink-0">
                <CreditCard className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--ink)] mb-1">
                  Thông tin thanh toán
                </div>
                {order.paymentTransactionId ? (
                  <div className="font-mono text-xs font-semibold text-[var(--ink-muted)] break-all">
                    Mã GD: {order.paymentTransactionId}
                  </div>
                ) : (
                  <div className="text-xs text-[var(--ink-muted)]">
                    Thanh toán tiêu chuẩn
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E5E5E5] rounded-[8px] max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="font-display text-lg font-extrabold text-[var(--ink)]">
              Xác nhận hủy đơn hàng
            </h3>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
              Bạn có chắc chắn muốn hủy đơn hàng #{order.id} không? Sản phẩm sẽ được hoàn lại tồn kho ngay lập tức.
            </p>

            {cancelError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">
                {cancelError}
              </div>
            )}

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  if (!isCancelling) {
                    setShowCancelModal(false);
                    setCancelError(null);
                  }
                }}
                disabled={isCancelling}
                className="h-10 px-4 text-xs font-bold bg-white border border-[#D9D9D9] text-[#1A1A1A] rounded-[6px] hover:bg-[#F5F5F5] cursor-pointer"
              >
                Giữ đơn hàng
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={isCancelling}
                className="h-10 px-5 text-xs font-bold bg-[#C10007] hover:bg-[#9F0712] text-white rounded-[6px] disabled:opacity-50 cursor-pointer"
              >
                {isCancelling ? "Đang hủy..." : "Xác nhận hủy đơn"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  return (
    <ProtectedRoute>
      <CustomerShell>
        <Suspense fallback={<OrderDetailSkeleton />}>
          <OrderDetailContent params={params} />
        </Suspense>
      </CustomerShell>
    </ProtectedRoute>
  );
}
