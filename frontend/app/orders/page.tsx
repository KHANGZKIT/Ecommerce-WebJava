"use client";

import React, { useEffect, useState, useCallback, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Package,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { ProtectedRoute } from "@/features/auth/AuthGuard";
import { useAuth } from "@/features/auth/AuthContext";
import { formatVndPrice } from "@/components/product/ProductCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getOrdersByUserApi } from "@/lib/api/orders";
import { ApiError } from "@/lib/api/client";
import { OrderDto, OrderItemDto, Page } from "@/types/order";

const PAGE_SIZE = 10;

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

function formatOrderItems(items: OrderItemDto[] | undefined): string {
  if (!items || items.length === 0) return "0 sản phẩm";
  const countLabel = `${items.length} sản phẩm`;
  const firstProductName = items[0]?.productName;
  return firstProductName ? `${countLabel} · ${firstProductName}` : countLabel;
}

function OrdersLoadingSkeleton() {
  return (
    <div className="tg-card overflow-hidden animate-pulse">
      <div className="bg-[var(--canvas)] border-b border-[var(--hairline)] px-6 py-4 h-12" />
      <div className="divide-y divide-[var(--hairline)] p-6 space-y-5">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex justify-between items-center py-2">
            <div className="space-y-2">
              <div className="h-4 w-32 bg-[var(--surface-step)] rounded-md" />
              <div className="h-3 w-52 bg-[var(--surface-step)] rounded-md" />
            </div>
            <div className="h-9 w-24 bg-[var(--surface-step)] rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}

function OrdersContent() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawPage = searchParams.get("page");
  const pageParam = Math.max(1, parseInt(rawPage || "1", 10) || 1);
  const backendPage = pageParam - 1;

  const [pageData, setPageData] = useState<Page<OrderDto> | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isAccessDenied, setIsAccessDenied] = useState<boolean>(false);

  const fetchOrders = useCallback(
    async (targetBackendPage: number) => {
      if (!user?.id) return;
      setIsLoading(true);
      setError(null);
      setIsAccessDenied(false);

      try {
        const data = await getOrdersByUserApi(user.id, targetBackendPage, PAGE_SIZE);
        setPageData(data);
      } catch (err: unknown) {
        if (err instanceof ApiError && err.status === 403) {
          setIsAccessDenied(true);
          setError("Bạn không có quyền truy cập danh sách đơn hàng.");
        } else {
          const msg =
            err instanceof ApiError
              ? err.message
              : err instanceof Error
              ? err.message
              : "Không thể lấy danh sách đơn hàng. Vui lòng thử lại sau.";
          setError(msg);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [user?.id]
  );

  useEffect(() => {
    if (user?.id) fetchOrders(backendPage);
  }, [user?.id, backendPage, fetchOrders]);

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(newPage));
    router.push(`/orders?${params.toString()}`);
  };

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: "Tài khoản", href: "/profile" },
          { label: "Đơn hàng của tôi", isCurrent: true },
        ]}
      />

      <div className="pb-5 border-b border-[var(--hairline)]">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
          Đơn hàng của tôi
        </h1>
        <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
          Theo dõi quá trình xử lý, trạng thái giao nhận và lịch sử các đơn hàng đã đặt.
        </p>
      </div>

      {isAccessDenied && (
        <div className="max-w-md mx-auto py-12 px-6 text-center tg-card border-rose-200">
          <div className="w-12 h-12 mx-auto mb-4 rounded-[2px] bg-rose-50 flex items-center justify-center text-rose-600">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="font-display text-lg font-bold text-[var(--ink)] mb-2">
            Không có quyền truy cập
          </h2>
          <p className="text-sm text-[var(--ink-muted)] mb-6">
            Bạn không có quyền xem thông tin danh sách đơn hàng này.
          </p>
          <Link
            href="/shop"
            className="h-10 px-6 text-xs font-bold text-white bg-[var(--brand)] hover:bg-[var(--brand-hover)] rounded-[2px] inline-flex items-center justify-center"
          >
            Về cửa hàng
          </Link>
        </div>
      )}

      {!isAccessDenied && error && (
        <div className="max-w-md mx-auto py-12 px-6 text-center tg-card border-rose-200">
          <div className="w-12 h-12 mx-auto mb-4 rounded-[2px] bg-rose-50 flex items-center justify-center text-rose-600">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="font-display text-lg font-bold text-[var(--ink)] mb-2">
            Không thể tải đơn hàng
          </h2>
          <p className="text-sm text-[var(--ink-muted)] mb-6">{error}</p>
          <button
            type="button"
            onClick={() => fetchOrders(backendPage)}
            className="h-10 px-6 text-xs font-bold text-white bg-[var(--brand)] hover:bg-[var(--brand-hover)] rounded-[2px] cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      )}

      {!isAccessDenied && !error && isLoading && <OrdersLoadingSkeleton />}

      {!isAccessDenied &&
        !error &&
        !isLoading &&
        (!pageData || pageData.totalElements === 0 || pageData.empty) && (
          <div className="max-w-lg mx-auto py-14 px-6 text-center tg-card">
            <div className="w-16 h-16 mx-auto mb-4 rounded-[2px] bg-[var(--surface-ice)] border border-[var(--hairline)] flex items-center justify-center text-[var(--brand)]">
              <Package className="w-7 h-7" />
            </div>
            <h2 className="font-display text-xl font-bold text-[var(--ink)] mb-2">
              Bạn chưa có đơn hàng nào
            </h2>
            <p className="text-sm text-[var(--ink-muted)] mb-6 leading-relaxed">
              Hãy khám phá bộ sưu tập thiết bị công nghệ chính hãng mới nhất tại TechGear.
            </p>
            <Link
              href="/shop"
              className="tg-press h-11 px-7 text-sm font-bold text-white bg-[var(--brand)] hover:bg-[var(--brand-hover)] rounded-[2px] inline-flex items-center gap-2 shadow-xs"
            >
              <span>Khám phá sản phẩm ngay</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

      {!isAccessDenied &&
        !error &&
        !isLoading &&
        pageData &&
        pageData.totalElements > 0 &&
        !pageData.empty && (
          <div className="tg-card overflow-hidden">
            {/* Desktop Table */}
            <div className="hidden lg:grid grid-cols-12 gap-4 items-center bg-[var(--canvas)] border-b border-[var(--hairline)] px-6 py-3.5 text-xs font-bold text-[var(--ink-muted)] uppercase tracking-wider">
              <div className="col-span-2">Mã đơn hàng</div>
              <div className="col-span-2">Ngày đặt</div>
              <div className="col-span-2">Trạng thái</div>
              <div className="col-span-3">Sản phẩm</div>
              <div className="col-span-2">Tổng tiền</div>
              <div className="col-span-1 text-right">Thao tác</div>
            </div>

            <div className="hidden lg:block divide-y divide-[var(--hairline)]">
              {pageData.content.map((order) => (
                <div
                  key={order.id}
                  className="grid grid-cols-12 gap-4 items-center px-6 py-4 hover:bg-[var(--canvas)]/70 transition-colors"
                >
                  <div className="col-span-2 font-mono text-sm font-bold text-[var(--ink)]">
                    #{order.id}
                  </div>
                  <div className="col-span-2 text-xs text-[var(--ink-muted)] tabular-nums">
                    {formatOrderDate(order.createdAt)}
                  </div>
                  <div className="col-span-2">
                    <StatusBadge status={order.status} />
                  </div>
                  <div
                    className="col-span-3 text-sm text-[var(--ink)] truncate"
                    title={formatOrderItems(order.items)}
                  >
                    {formatOrderItems(order.items)}
                  </div>
                  <div className="col-span-2 text-sm font-extrabold text-[var(--brand)] tabular-nums">
                    {formatVndPrice(order.totalAmount)}
                  </div>
                  <div className="col-span-1 flex justify-end">
                    <Link
                      href={`/orders/${order.id}`}
                      className="h-8 px-3.5 text-xs font-bold text-[#155DFC] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-[6px] transition-colors inline-flex items-center whitespace-nowrap"
                    >
                      Chi tiết
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Mobile Cards */}
            <div className="lg:hidden divide-y divide-[var(--hairline)]">
              {pageData.content.map((order) => (
                <div key={order.id} className="p-5 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-mono text-sm font-bold text-[var(--ink)]">
                      Đơn hàng #{order.id}
                    </span>
                    <StatusBadge status={order.status} />
                  </div>
                  <div className="text-xs text-[var(--ink-faint)] tabular-nums">
                    {formatOrderDate(order.createdAt)}
                  </div>
                  <div className="text-sm text-[var(--ink)]">
                    {formatOrderItems(order.items)}
                  </div>
                  <div className="flex justify-between items-baseline pt-2 border-t border-[var(--hairline)]">
                    <span className="text-xs text-[var(--ink-muted)]">Tổng tiền</span>
                    <span className="text-base font-extrabold text-[var(--brand)] tabular-nums">
                      {formatVndPrice(order.totalAmount)}
                    </span>
                  </div>
                  <Link
                    href={`/orders/${order.id}`}
                    className="w-full h-10 text-xs font-bold text-[#155DFC] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-[6px] transition-colors flex items-center justify-center"
                  >
                    Xem chi tiết đơn hàng
                  </Link>
                </div>
              ))}
            </div>

            {pageData.totalPages > 1 && (
              <div className="px-6 py-4 bg-[var(--canvas)] border-t border-[var(--hairline)] flex flex-col sm:flex-row justify-between items-center gap-3">
                <div className="text-xs text-[var(--ink-muted)] tabular-nums">
                  Hiển thị{" "}
                  {pageData.totalElements === 0 ? 0 : pageData.number * PAGE_SIZE + 1} –{" "}
                  {Math.min((pageData.number + 1) * PAGE_SIZE, pageData.totalElements)} /{" "}
                  {pageData.totalElements} đơn hàng
                </div>

                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => handlePageChange(pageParam - 1)}
                    disabled={pageData.first || pageParam <= 1}
                    className="h-8 px-3 rounded-[6px] border border-[#D9D9D9] bg-white text-[#1A1A1A] font-semibold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Trước
                  </button>
                  {Array.from({ length: pageData.totalPages }, (_, idx) => idx + 1)
                    .filter((p) => {
                      const total = pageData.totalPages;
                      if (total <= 5) return true;
                      if (p === 1 || p === total) return true;
                      return Math.abs(p - pageParam) <= 1;
                    })
                    .map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => handlePageChange(p)}
                        className={`w-8 h-8 flex items-center justify-center rounded-[6px] font-bold tabular-nums cursor-pointer ${
                          p === pageParam
                            ? "bg-[var(--brand)] text-white"
                            : "bg-white border border-[var(--hairline)] text-[var(--ink)] hover:border-[var(--brand)]"
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  <button
                    type="button"
                    onClick={() => handlePageChange(pageParam + 1)}
                    disabled={pageData.last || pageParam >= pageData.totalPages}
                    className="h-8 px-3 rounded-[6px] border border-[#D9D9D9] bg-white text-[#1A1A1A] font-semibold inline-flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                  >
                    Sau
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
    </div>
  );
}

export default function MyOrdersPage() {
  return (
    <ProtectedRoute>
      <CustomerShell>
        <Suspense fallback={<OrdersLoadingSkeleton />}>
          <OrdersContent />
        </Suspense>
      </CustomerShell>
    </ProtectedRoute>
  );
}
