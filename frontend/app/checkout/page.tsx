"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  MapPin,
  CreditCard,
  PackageCheck,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Zap,
} from "lucide-react";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { ProtectedRoute } from "@/features/auth/AuthGuard";
import { formatVndPrice } from "@/components/product/ProductCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { getCartApi } from "@/lib/api/cart";
import { checkoutApi } from "@/lib/api/checkout";
import { ApiError, fetchApi } from "@/lib/api/client";
import { CartDto } from "@/types/cart";
import { CheckoutRequest, CheckoutResponse } from "@/types/order";
import { PaymentMethod } from "@/types/payment";

interface PaymentOption {
  id: PaymentMethod;
  label: string;
  desc: string;
  available: boolean;
  badge?: string;
}

const PAYMENT_METHODS: PaymentOption[] = [
  {
    id: "MOMO",
    label: "Ví MoMo",
    desc: "Cổng thanh toán MoMo Sandbox — quét mã QR hoặc liên kết ví",
    available: true,
    badge: "Khả dụng",
  },
  {
    id: "CREDIT_CARD",
    label: "Thẻ Quốc Tế",
    desc: "Visa, MasterCard, JCB (Sắp ra mắt)",
    available: false,
    badge: "Sắp có",
  },
  {
    id: "DEBIT_CARD",
    label: "Thẻ ATM Nội Địa",
    desc: "Napas (Sắp ra mắt)",
    available: false,
    badge: "Sắp có",
  },
  {
    id: "UPI",
    label: "VNPAY QR",
    desc: "Cổng VNPAY (Đang bảo trì)",
    available: false,
    badge: "Chưa hỗ trợ",
  },
  {
    id: "NET_BANKING",
    label: "Internet Banking",
    desc: "Chuyển khoản trực tuyến (Sắp ra mắt)",
    available: false,
    badge: "Sắp có",
  },
  {
    id: "WALLET",
    label: "Ví Điện Tử Khác",
    desc: "ZaloPay, ShopeePay (Sắp ra mắt)",
    available: false,
    badge: "Sắp có",
  },
];

function CheckoutContent() {
  const router = useRouter();

  const [cart, setCart] = useState<CartDto | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [cartError, setCartError] = useState<string | null>(null);

  const [shippingAddress, setShippingAddress] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("MOMO");
  const [notes, setNotes] = useState<string>("");

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isDemoPaying, setIsDemoPaying] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setCartError(null);

    getCartApi()
      .then((data) => {
        if (!isMounted) return;
        setCart(data);
      })
      .catch((err: unknown) => {
        if (!isMounted) return;
        const msg =
          err instanceof ApiError
            ? err.message
            : err instanceof Error
            ? err.message
            : "Không thể lấy thông tin giỏ hàng để thanh toán.";
        setCartError(msg);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setValidationError(null);
    setSubmitError(null);

    if (!cart || !cart.items || cart.items.length === 0) {
      setValidationError("Giỏ hàng của bạn đang trống. Vui lòng thêm sản phẩm trước khi đặt hàng.");
      return;
    }

    const trimmedAddress = shippingAddress.trim();
    if (!trimmedAddress || trimmedAddress.length < 10) {
      setValidationError("Địa chỉ giao hàng phải có ít nhất 10 ký tự.");
      return;
    }
    if (trimmedAddress.length > 500) {
      setValidationError("Địa chỉ giao hàng không được vượt quá 500 ký tự.");
      return;
    }

    const trimmedNotes = notes.trim();
    if (trimmedNotes.length > 500) {
      setValidationError("Ghi chú đơn hàng không được vượt quá 500 ký tự.");
      return;
    }

    if (paymentMethod !== "MOMO") {
      setValidationError(
        "Phương thức thanh toán đã chọn chưa được kích hoạt. Hiện tại TechGear hỗ trợ thanh toán qua Ví MoMo Sandbox."
      );
      return;
    }

    setIsSubmitting(true);

    const idempotencyKey =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `order-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

    try {
      const payload: CheckoutRequest = {
        shippingAddress: trimmedAddress,
        paymentMethod,
        notes: trimmedNotes || undefined,
      };

      const res: CheckoutResponse = await checkoutApi(payload, idempotencyKey);

      if (res.payUrl) {
        window.location.href = res.payUrl;
        return;
      }

      const orderIdParam = res.orderId ? `&orderId=${res.orderId}` : "";
      const statusParam = `status=${encodeURIComponent(res.status || "CONFIRMED")}`;
      const amountParam = res.totalAmount
        ? `&totalAmount=${res.totalAmount}`
        : cart.totalPrice
        ? `&totalAmount=${cart.totalPrice}`
        : "";

      router.push(`/payment-result?${statusParam}${orderIdParam}${amountParam}`);
    } catch (err: unknown) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
          ? err.message
          : "Không thể xử lý đơn hàng. Vui lòng kiểm tra lại thông tin và thử lại.";
      setSubmitError(msg);
      setIsSubmitting(false);
    }
  };

  const handleDemoFastPay = async () => {
    if (isSubmitting || isDemoPaying) return;

    setValidationError(null);
    setSubmitError(null);

    if (!cart || !cart.items || cart.items.length === 0) {
      setValidationError("Giỏ hàng của bạn đang trống. Vui lòng thêm sản phẩm trước khi thanh toán.");
      return;
    }

    const trimmedAddress = shippingAddress.trim();
    if (!trimmedAddress || trimmedAddress.length < 10) {
      setValidationError("Vui lòng nhập địa chỉ giao hàng (tối thiểu 10 ký tự) trước khi bấm Thanh toán nhanh.");
      return;
    }
    if (trimmedAddress.length > 500) {
      setValidationError("Địa chỉ giao hàng không được vượt quá 500 ký tự.");
      return;
    }

    const trimmedNotes = notes.trim();
    if (trimmedNotes.length > 500) {
      setValidationError("Ghi chú đơn hàng không được vượt quá 500 ký tự.");
      return;
    }

    setIsDemoPaying(true);

    const idempotencyKey =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `demo-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

    try {
      const payload: CheckoutRequest = {
        shippingAddress: trimmedAddress,
        paymentMethod: "MOMO",
        notes: trimmedNotes ? `${trimmedNotes} [TEST DEMO]` : "[TEST DEMO - Thanh toán nhanh]",
      };

      const res: CheckoutResponse = await checkoutApi(payload, idempotencyKey);
      const orderId = res.orderId;

      if (!orderId) {
        throw new Error("Không nhận được mã đơn hàng từ máy chủ.");
      }

      // Immediately confirm via demo endpoint instead of redirecting to broken MoMo Sandbox
      await fetchApi(`/api/v1/payments/demo/confirm/${orderId}`, {
        method: "POST",
      });

      const amountParam = res.totalAmount
        ? `&totalAmount=${res.totalAmount}`
        : cart.totalPrice
        ? `&totalAmount=${cart.totalPrice}`
        : "";
      router.push(`/payment-result?status=CONFIRMED&orderId=${orderId}${amountParam}&demo=1`);
    } catch (err: unknown) {
      const msg =
        err instanceof ApiError
          ? err.status === 404 || err.status === 405
            ? "Backend trên Azure chưa cập nhật endpoint Thanh toán nhanh. Hãy chạy: git pull && sudo docker compose up -d --build payment-service."
            : err.message
          : err instanceof Error
          ? err.message
          : "Không thể hoàn tất thanh toán nhanh. Vui lòng thử lại.";
      setSubmitError(msg);
      setIsDemoPaying(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-56 bg-[var(--surface-step)] rounded-xl" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="h-56 tg-card" />
            <div className="h-48 tg-card" />
          </div>
          <div className="lg:col-span-4 h-72 tg-card" />
        </div>
      </div>
    );
  }

  if (cartError || !cart) {
    return (
      <div className="p-8 border border-[#FECACA] bg-white rounded-[8px] max-w-xl mx-auto my-12 text-center">
        <div className="w-14 h-14 mx-auto mb-4 rounded-[2px] bg-rose-50 text-rose-600 flex items-center justify-center">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="font-display text-xl font-bold text-[var(--ink)] mb-2">
          Không thể tải thông tin đơn hàng
        </h2>
        <p className="text-sm text-[var(--ink-muted)] mb-6">
          {cartError || "Đã xảy ra lỗi mạng trong quá trình truy xuất giỏ hàng."}
        </p>
        <Link
          href="/cart"
          className="inline-flex h-11 px-6 rounded-[2px] bg-[var(--brand)] text-white text-sm font-bold items-center justify-center hover:bg-[var(--brand-hover)]"
        >
          ← Quay lại giỏ hàng
        </Link>
      </div>
    );
  }

  const items = cart.items || [];
  const itemCount = items.length;
  const totalPrice = cart.totalPrice || 0;

  if (itemCount === 0) {
    return (
      <div className="py-12 px-8 max-w-xl mx-auto my-8 text-center tg-card">
        <div className="w-16 h-16 mx-auto mb-4 rounded-[2px] bg-[var(--surface-ice)] text-[var(--brand)] flex items-center justify-center">
          <ShoppingCart className="w-7 h-7" />
        </div>
        <h2 className="font-display text-2xl font-extrabold text-[var(--ink)] tracking-tight mb-2">
          Chưa có sản phẩm nào để thanh toán
        </h2>
        <p className="text-sm text-[var(--ink-muted)] max-w-md mx-auto mb-6 leading-relaxed">
          Giỏ hàng của bạn hiện đang trống. Vui lòng chọn sản phẩm trước khi tiến hành thanh toán.
        </p>
        <Link
          href="/shop"
          className="tg-press inline-flex h-11 px-6 rounded-[2px] bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-bold items-center justify-center gap-2"
        >
          <span>Khám phá cửa hàng</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Giỏ hàng", href: "/cart" },
          { label: "Thanh toán", isCurrent: true },
        ]}
      />

      <div className="pb-5 border-b border-[var(--hairline)] mb-7">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
          Xác nhận đặt hàng
        </h1>
        <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
          Hoàn tất địa chỉ nhận hàng và hình thức thanh toán bảo mật tại TechGear.
        </p>
      </div>

      {(validationError || submitError) && (
        <div className="mb-6 p-4 bg-[#FEF2F2] border border-[#FECACA] rounded-[8px] flex items-center justify-between text-xs font-medium text-[#C10007]">
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {validationError || submitError}
          </span>
          <button
            type="button"
            onClick={() => {
              setValidationError(null);
              setSubmitError(null);
            }}
            className="font-bold underline cursor-pointer ml-3 shrink-0"
          >
            Đóng
          </button>
        </div>
      )}

      <form onSubmit={handlePlaceOrder}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
          {/* LEFT: Steps */}
          <div
            className={`lg:col-span-8 space-y-6 ${
              isSubmitting ? "pointer-events-none opacity-80" : ""
            }`}
          >
            {/* Step 1: Shipping */}
            <div className="tg-card p-6 sm:p-7 space-y-5">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-[2px] bg-[var(--surface-ice)] text-[var(--brand)] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold text-[var(--ink)]">
                    Địa chỉ giao hàng
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Nhập địa chỉ chi tiết tại Việt Nam để giao nhanh 2H.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="shippingAddress"
                    className="block text-xs font-bold text-[var(--ink)] mb-1.5"
                  >
                    Địa chỉ nhận hàng *
                  </label>
                  <textarea
                    id="shippingAddress"
                    required
                    rows={3}
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố"
                    className="w-full p-3.5 bg-[#F5F5F5] border border-[#D9D9D9] rounded-[6px] text-sm text-[#1A1A1A] placeholder:text-[#8C8C8C] focus:bg-white focus:border-[#C10007] focus:outline-none transition-colors"
                  />
                  <div className="flex justify-between items-center mt-1 text-[11px] text-[var(--ink-faint)]">
                    <span>Tối thiểu 10 ký tự</span>
                    <span className="tabular-nums">{shippingAddress.length}/500</span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="notes"
                    className="block text-xs font-bold text-[var(--ink)] mb-1.5"
                  >
                    Ghi chú giao hàng (Tùy chọn)
                  </label>
                  <input
                    id="notes"
                    type="text"
                    maxLength={500}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi giao..."
                    className="w-full h-11 px-3.5 bg-[#F5F5F5] border border-[#D9D9D9] rounded-[6px] text-sm text-[#1A1A1A] placeholder:text-[#8C8C8C] focus:bg-white focus:border-[#C10007] focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Payment Method */}
            <div className="tg-card p-6 sm:p-7 space-y-5">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-[2px] bg-[var(--surface-ice)] text-[var(--brand)] flex items-center justify-center shrink-0">
                  <CreditCard className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold text-[var(--ink)]">
                    Phương thức thanh toán
                  </h2>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Chọn cổng thanh toán trực tuyến an toàn.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {PAYMENT_METHODS.map((method) => {
                  const isSelected = paymentMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      disabled={!method.available}
                      onClick={() => {
                        if (method.available) setPaymentMethod(method.id);
                      }}
                      className={`p-4 rounded-[8px] text-left transition-all flex flex-col justify-between ${
                        !method.available
                          ? "opacity-55 cursor-not-allowed border border-[#E5E5E5] bg-[#F5F5F5]"
                          : isSelected
                          ? "border-2 border-[#C10007] bg-[#FEF2F2] cursor-pointer"
                          : "border border-[#E5E5E5] bg-white hover:border-[#C10007]/50 cursor-pointer"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2 gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-sm font-bold text-[var(--ink)]">
                            {method.label}
                          </span>
                          {method.badge && (
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-[2px] ${
                                method.available
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-slate-200 text-slate-600"
                              }`}
                            >
                              {method.badge}
                            </span>
                          )}
                        </div>
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                            isSelected
                              ? "border-[var(--brand)] bg-[var(--brand)]"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {isSelected && (
                            <span className="w-1.5 h-1.5 rounded-full bg-white" />
                          )}
                        </span>
                      </div>
                      <span className="text-xs text-[var(--ink-muted)] leading-relaxed">
                        {method.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Order Review */}
            <div className="tg-card p-6 sm:p-7">
              <div className="flex items-center justify-between mb-4 pb-3.5 border-b border-[var(--hairline)]">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-[2px] bg-[var(--surface-ice)] text-[var(--brand)] flex items-center justify-center shrink-0">
                    <PackageCheck className="w-4 h-4" />
                  </span>
                  <h2 className="font-display text-lg font-bold text-[var(--ink)]">
                    Kiểm tra sản phẩm ({itemCount})
                  </h2>
                </div>
                <Link
                  href="/cart"
                  className="text-xs font-semibold text-[var(--brand)] hover:underline"
                >
                  Chỉnh sửa giỏ hàng
                </Link>
              </div>

              <div className="divide-y divide-[var(--hairline)]">
                {items.map((item) => {
                  const itemId = item.id ?? item.productId;
                  return (
                    <div
                      key={itemId}
                      className="py-3.5 flex items-center justify-between gap-4 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-14 h-14 bg-[#FAFAFA] border border-[#E5E5E5] rounded-[6px] p-1.5 flex items-center justify-center shrink-0 overflow-hidden">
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
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[var(--ink)] truncate">
                            {item.productName}
                          </div>
                          <div className="text-xs text-[var(--ink-muted)]">
                            SKU: {item.productSku || `TG-${item.productId}`} · SL: {item.quantity}
                          </div>
                        </div>
                      </div>
                      <div className="text-sm font-extrabold text-[var(--ink)] tabular-nums shrink-0">
                        {formatVndPrice(item.subtotal || item.unitPrice * item.quantity)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT: Sticky Summary */}
          <div className="lg:col-span-4 lg:sticky lg:top-[136px]">
            <div className="tg-card p-6 space-y-5">
              <h2 className="font-display text-lg font-extrabold text-[var(--ink)] border-b border-[var(--hairline)] pb-3.5">
                Tóm tắt thanh toán
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-[var(--ink-muted)]">Tạm tính</span>
                  <span className="font-bold text-[var(--ink)] tabular-nums">
                    {formatVndPrice(totalPrice)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--ink-muted)]">Vận chuyển</span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-[2px] bg-emerald-50 text-emerald-700 text-xs font-bold">
                    Miễn phí
                  </span>
                </div>
                <div className="pt-3.5 border-t border-[var(--hairline)] flex justify-between items-baseline">
                  <span className="text-sm font-bold text-[var(--ink)]">
                    Tổng thanh toán
                  </span>
                  <span className="text-2xl font-extrabold text-[var(--brand)] tabular-nums">
                    {formatVndPrice(totalPrice)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || isDemoPaying || itemCount === 0}
                className={`tg-press w-full h-12 rounded-[6px] font-bold uppercase tracking-wide text-sm flex items-center justify-center gap-2 ${
                  isSubmitting || isDemoPaying || itemCount === 0
                    ? "bg-[#E5E5E5] text-[#8C8C8C] cursor-not-allowed"
                    : "bg-[#C10007] hover:bg-[#9F0712] text-white cursor-pointer"
                }`}
              >
                {isSubmitting ? "Đang xử lý đơn hàng..." : "Đặt hàng ngay"}
                {!isSubmitting && <ArrowRight className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={handleDemoFastPay}
                disabled={isSubmitting || isDemoPaying || itemCount === 0}
                className={`tg-press w-full h-11 rounded-[6px] font-bold text-xs flex items-center justify-center gap-2 border transition-colors ${
                  isSubmitting || isDemoPaying || itemCount === 0
                    ? "bg-[#F5F5F5] border-[#E5E5E5] text-[#8C8C8C] cursor-not-allowed"
                    : "bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-900 cursor-pointer"
                }`}
                title="Bỏ qua cổng MoMo Sandbox đang lỗi để xác nhận đơn hàng thử nghiệm ngay"
              >
                <Zap className="w-4 h-4 text-amber-600" />
                {isDemoPaying ? "Đang xác nhận thanh toán nhanh..." : "Thanh toán nhanh (Test Demo)"}
              </button>

              <Link
                href="/cart"
                className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--brand)] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Quay lại giỏ hàng
              </Link>

              <div className="pt-4 border-t border-[var(--hairline)] flex items-center gap-2 text-xs text-[var(--ink-muted)]">
                <ShieldCheck className="w-4 h-4 text-[var(--brand)] shrink-0" />
                <span>Giao dịch được mã hóa và bảo vệ bởi TechGear.</span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <ProtectedRoute>
      <CustomerShell>
        <CheckoutContent />
      </CustomerShell>
    </ProtectedRoute>
  );
}
