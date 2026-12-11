"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingCart,
  ShieldCheck,
  RefreshCw,
  Truck,
  Check,
  Cpu,
  ChevronRight,
  Star,
  Plus,
  Minus,
  Gift,
  Wrench,
  Headphones,
  Monitor,
  HardDrive,
  MemoryStick,
  CircuitBoard,
} from "lucide-react";
import { toast } from "sonner";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { ProductCard } from "@/components/product/ProductCard";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { EmptyState, ErrorState } from "@/components/ui/FeedbackStates";
import { useAuth } from "@/features/auth/AuthContext";
import { useCompare } from "@/components/catalog/CompareContext";
import { getProductByIdApi, getProductsByCategoryApi } from "@/lib/api/catalog";
import { addToCartApi } from "@/lib/api/cart";
import { ApiError } from "@/lib/api/client";
import {
  extractGearvnSpecs,
  getRetailDiscountInfo,
  HardwareSpecItem,
  parseProductNarrativeAndSpecs,
} from "@/lib/formatProduct";
import { ProductDto } from "@/types/catalog";

interface ProductDetailViewProps {
  id: string;
}

function SpecIcon({ kind }: { kind: HardwareSpecItem["kind"] }) {
  const cls = "w-4 h-4 text-[#C10007] shrink-0";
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

export function ProductDetailView({ id }: ProductDetailViewProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { isSelected, toggleItem } = useCompare();

  const [product, setProduct] = useState<ProductDto | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<ProductDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [notFound, setNotFound] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState<boolean>(false);

  const [quantity, setQuantity] = useState<number>(1);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [isBuyingNow, setIsBuyingNow] = useState<boolean>(false);
  const [addSuccess, setAddSuccess] = useState<boolean>(false);
  const [addError, setAddError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setNotFound(false);
    setError(null);
    setImgFailed(false);
    setAddSuccess(false);
    setAddError(null);
    setRelatedProducts([]);

    getProductByIdApi(id)
      .then((data) => {
        if (!isMounted) return;
        if (!data || !data.id) {
          setNotFound(true);
        } else {
          setProduct(data);
          setQuantity(data.stockQuantity > 0 ? 1 : 0);

          if (data.category?.id) {
            getProductsByCategoryApi(data.category.id, { page: 0, size: 8 })
              .then((rel) => {
                if (!isMounted) return;
                const peers = (rel.content || [])
                  .filter((p) => p.id !== data.id && p.active)
                  .slice(0, 5);
                setRelatedProducts(peers);
              })
              .catch(() => {});
          }
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        if (err instanceof ApiError && (err.status === 404 || err.status === 400)) {
          setNotFound(true);
        } else {
          setError(
            err instanceof Error
              ? err.message
              : "Không thể tải thông tin sản phẩm lúc này."
          );
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleDecrement = () => {
    if (quantity > 1) setQuantity((q) => q - 1);
  };

  const handleIncrement = () => {
    if (product && quantity < product.stockQuantity) {
      setQuantity((q) => q + 1);
    }
  };

  const handleAddToCart = async (goToCheckout = false) => {
    if (!product || product.stockQuantity <= 0 || isAdding || isBuyingNow) return;

    if (!isAuthenticated) {
      toast.info("Vui lòng đăng nhập để tiếp tục mua sắm");
      router.push(`/login?redirect=/products/${product.id}`);
      return;
    }

    if (goToCheckout) setIsBuyingNow(true);
    else setIsAdding(true);
    setAddSuccess(false);
    setAddError(null);

    try {
      await addToCartApi({ productId: product.id, quantity });
      window.dispatchEvent(new Event("techgear:cart-updated"));
      if (goToCheckout) {
        router.push("/checkout");
        return;
      }
      setAddSuccess(true);
      toast.success("Đã thêm vào giỏ hàng", {
        description: `${quantity} × ${product.name}`,
      });
    } catch (err: unknown) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
          ? err.message
          : "Không thể thêm sản phẩm vào giỏ hàng.";
      setAddError(message);
      toast.error(message);
    } finally {
      setIsAdding(false);
      setIsBuyingNow(false);
    }
  };

  if (isLoading) {
    return (
      <CustomerShell>
        <div className="animate-pulse space-y-5">
          <div className="h-4 w-64 bg-[#E5E5E5] rounded-[4px]" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-4 aspect-[4/3] bg-white rounded-[8px] border border-[#E5E5E5]" />
            <div className="lg:col-span-5 bg-white rounded-[8px] border border-[#E5E5E5] p-5 space-y-4">
              <div className="h-6 w-4/5 bg-[#EEEEEE] rounded" />
              <div className="h-10 w-1/2 bg-[#EEEEEE] rounded" />
              <div className="h-28 w-full bg-[#F5F5F5] rounded-[6px]" />
              <div className="h-14 w-full bg-[#EEEEEE] rounded-[6px]" />
            </div>
            <div className="lg:col-span-3 bg-white rounded-[8px] border border-[#E5E5E5] p-5 space-y-3">
              <div className="h-24 w-full bg-[#FEF2F2] rounded-[6px]" />
              <div className="h-40 w-full bg-[#F5F5F5] rounded-[6px]" />
            </div>
          </div>
        </div>
      </CustomerShell>
    );
  }

  if (notFound) {
    return (
      <CustomerShell>
        <div className="my-6">
          <EmptyState
            title="Không tìm thấy sản phẩm"
            message={`Sản phẩm bạn đang tìm kiếm (ID: #${id}) không tồn tại hoặc đã ngừng kinh doanh.`}
            actionLabel="Quay lại cửa hàng"
            onAction={() => router.push("/shop")}
          />
        </div>
      </CustomerShell>
    );
  }

  if (error || !product) {
    return (
      <CustomerShell>
        <div className="my-6">
          <ErrorState
            title="Lỗi kết nối máy chủ"
            message={error || "Không thể tải thông tin sản phẩm lúc này."}
            onRetry={() => window.location.reload()}
          />
        </div>
      </CustomerShell>
    );
  }

  const isAvailable = product.stockQuantity > 0 && product.active;
  const gearvnSpecs = extractGearvnSpecs(product);
  const { intro: cleanDescription, specRows } =
    parseProductNarrativeAndSpecs(product);
  const hasValidImage = Boolean(product.imageUrl && !imgFailed);
  const compared = isSelected(product.id);
  const { discountPct, originalPrice } = getRetailDiscountInfo(
    product.id,
    product.price
  );
  const showDiscount = product.price >= 500_000;

  return (
    <CustomerShell>
      {/* Breadcrumbs */}
      <div className="mb-3">
        <Breadcrumbs
          items={[
            { label: "Cửa hàng", href: "/shop" },
            ...(product.category
              ? [
                  {
                    label: product.category.name,
                    href: `/category/${product.category.id}`,
                  },
                ]
              : []),
            { label: product.name, isCurrent: true },
          ]}
        />
      </div>

      {/* =================================================================
          EXACT GEARVN 3-COLUMN PDP TOP FOLD (4 : 5 : 3)
         ================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start mb-6">
        {/* LEFT COLUMN (4 cols): Gallery Stage + Thông số nổi bật */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-[#E5E5E5] rounded-[8px] overflow-hidden">
            <div className="relative aspect-square w-full p-6 flex items-center justify-center bg-white">
              {hasValidImage ? (
                <img
                  src={product.imageUrl!}
                  alt={product.name}
                  onError={() => setImgFailed(true)}
                  className="max-h-[340px] w-full object-contain hover:scale-[1.03] transition-transform duration-300"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-center p-8 text-[#8C8C8C]">
                  <Cpu className="w-14 h-14 mb-3 opacity-40" />
                  <div className="text-xs font-bold">TECHGEAR OFFICIAL</div>
                </div>
              )}

              {showDiscount && (
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-[4px] bg-[#E30019] text-white text-xs font-bold tabular-nums">
                  -{discountPct}%
                </span>
              )}

              <span className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-[4px] bg-black/65 text-white font-mono text-[11px] font-semibold">
                1 / 1
              </span>
            </div>

            <div className="px-4 py-2.5 bg-[#FAFAFA] border-t border-[#E5E5E5] flex items-center justify-between text-[11.5px] text-[#666666]">
              <span className="font-mono font-semibold text-[#1A1A1A]">
                SKU: {product.sku || `TG-${String(product.id).padStart(5, "0")}`}
              </span>
              <span className="text-[#16A34A] font-semibold">Chính hãng VAT</span>
            </div>
          </div>

          {/* Thông số nổi bật 2-col Icon Grid */}
          <div className="bg-white border border-[#E5E5E5] rounded-[8px] p-4">
            <h2 className="text-[13px] font-bold uppercase text-[#1A1A1A] mb-3">
              Thông số nổi bật
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {gearvnSpecs.map((spec, idx) => (
                <div
                  key={`${spec.kind}-${idx}`}
                  className="flex items-center gap-2 p-2.5 rounded-[6px] bg-[#F5F5F5] border border-[#EAEAEA]"
                >
                  <SpecIcon kind={spec.kind} />
                  <span className="text-xs font-semibold text-[#262626] truncate">
                    {spec.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CENTER COLUMN (5 cols): Core Purchase & Conversion Stack */}
        <div className="lg:col-span-5 bg-white border border-[#E5E5E5] rounded-[8px] p-5 space-y-4">
          {/* Title & Meta Links */}
          <div>
            <h1 className="font-display text-xl sm:text-[22px] font-bold text-[#1A1A1A] leading-snug">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-[#F59E0B]">
                <span>4.9</span>
                <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
              </span>
              <span className="text-[#D9D9D9]">|</span>
              <a
                href="#specs-section"
                className="text-[#155DFC] hover:underline font-medium"
              >
                Thông số kỹ thuật
              </a>
              <span className="text-[#D9D9D9]">|</span>
              <button
                type="button"
                onClick={() =>
                  toggleItem({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    imageUrl: product.imageUrl || undefined,
                    categoryName: product.category?.name,
                    categoryId: product.category?.id,
                  })
                }
                className={`inline-flex items-center gap-1 font-semibold cursor-pointer ${
                  compared
                    ? "text-[#C10007]"
                    : "text-[#155DFC] hover:underline"
                }`}
              >
                {compared ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Đã thêm so sánh</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    <span>So sánh</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* GearVN Red Sale Price Block */}
          <div className="p-4 rounded-[8px] bg-[#FAFAFA] border border-[#EAEAEA]">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="text-[28px] sm:text-[30px] font-extrabold text-[#C10007] tracking-tight tabular-nums leading-none">
                {new Intl.NumberFormat("vi-VN").format(product.price)}₫
              </span>
              {showDiscount && (
                <>
                  <span className="text-sm text-[#737373] line-through tabular-nums">
                    {new Intl.NumberFormat("vi-VN").format(originalPrice)}₫
                  </span>
                  <span className="px-2 py-0.5 rounded-[4px] bg-[#FFE2E2] text-[#E7000B] text-xs font-bold tabular-nums">
                    -{discountPct}%
                  </span>
                </>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 mt-2.5 text-xs">
              <span className="text-[#666666]">Giá đã bao gồm thuế VAT</span>
              <span
                className={`font-bold ${
                  isAvailable ? "text-[#16A34A]" : "text-[#DC2626]"
                }`}
              >
                {isAvailable
                  ? `Còn ${product.stockQuantity} sản phẩm`
                  : "Tạm hết hàng"}
              </span>
            </div>
          </div>

          {/* Orange-bordered Promo Box (GearVN Quà tặng & Ưu đãi) */}
          <div className="rounded-[8px] border border-[#FDBA74] overflow-hidden">
            <div className="px-3.5 py-2 bg-[#FFF7ED] border-b border-[#FED7AA] flex items-center gap-2 text-[#C2410C] text-xs font-bold uppercase">
              <Gift className="w-4 h-4 shrink-0" />
              <span>Quà tặng & Ưu đãi đặc quyền TechGear</span>
            </div>
            <ul className="p-3.5 bg-white space-y-2 text-xs text-[#262626]">
              <li className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-[#C10007] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  Giảm thêm <strong className="text-[#C10007]">200.000₫</strong> khi thanh toán qua ví điện tử MoMo.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-[#C10007] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  Hỗ trợ <strong>trả góp 0% lãi suất</strong> qua thẻ tín dụng VISA / Mastercard / JCB.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-[#C10007] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>
                  Miễn phí cài đặt phần mềm & vệ sinh máy định kỳ tại Showroom TechGear.
                </span>
              </li>
            </ul>
          </div>

          {/* Quantity Stepper */}
          <div className="flex items-center justify-between gap-4 pt-1">
            <span className="text-xs font-bold text-[#1A1A1A]">Số lượng:</span>
            <div className="inline-flex items-center border border-[#D9D9D9] rounded-[6px] bg-white h-9 overflow-hidden">
              <button
                type="button"
                aria-label="Giảm số lượng"
                onClick={handleDecrement}
                disabled={!isAvailable || quantity <= 1}
                className="w-9 h-full flex items-center justify-center text-[#1A1A1A] hover:bg-[#F5F5F5] disabled:opacity-40 cursor-pointer transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <div className="w-11 h-full flex items-center justify-center font-mono text-sm font-bold text-[#1A1A1A] border-x border-[#E5E5E5] tabular-nums">
                {quantity}
              </div>
              <button
                type="button"
                aria-label="Tăng số lượng"
                onClick={handleIncrement}
                disabled={!isAvailable || quantity >= product.stockQuantity}
                className="w-9 h-full flex items-center justify-center text-[#1A1A1A] hover:bg-[#F5F5F5] disabled:opacity-40 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* GearVN 56px Red MUA NGAY + Blue-Outlined Thêm vào giỏ */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() => handleAddToCart(true)}
              disabled={!isAvailable || isAdding || isBuyingNow}
              className={`tg-press w-full h-[56px] px-5 rounded-[6px] flex flex-col items-center justify-center transition-colors ${
                isAvailable
                  ? "bg-[#C10007] hover:bg-[#9F0712] text-white cursor-pointer"
                  : "bg-[#E5E5E5] text-[#8C8C8C] cursor-not-allowed"
              }`}
            >
              <span className="text-[15px] font-extrabold uppercase tracking-wide leading-tight">
                {isBuyingNow
                  ? "Đang chuyển đến thanh toán..."
                  : !isAvailable
                  ? "TẠM HẾT HÀNG"
                  : "MUA NGAY"}
              </span>
              {isAvailable && !isBuyingNow && (
                <span className="text-[11px] font-medium text-white/90 mt-0.5">
                  Giao tận nơi hoặc nhận tại Showroom
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleAddToCart(false)}
              disabled={!isAvailable || isAdding || isBuyingNow}
              className={`tg-press w-full h-11 px-5 rounded-[6px] text-sm font-bold inline-flex items-center justify-center gap-2 border-2 transition-colors ${
                isAvailable
                  ? "bg-[#EFF6FF] border-[#155DFC] text-[#155DFC] hover:bg-[#155DFC] hover:text-white cursor-pointer"
                  : "bg-[#F5F5F5] border-[#E5E5E5] text-[#8C8C8C] cursor-not-allowed"
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              <span>{isAdding ? "Đang thêm..." : "Thêm vào giỏ hàng"}</span>
            </button>
          </div>

          {addSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-[6px] flex items-center justify-between text-xs text-emerald-800">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Check className="w-4 h-4 text-emerald-600" />
                Đã thêm {quantity} sản phẩm vào giỏ hàng.
              </span>
              <Link
                href="/cart"
                className="font-bold text-[#155DFC] hover:underline shrink-0"
              >
                Xem giỏ hàng →
              </Link>
            </div>
          )}

          {addError && (
            <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-[6px] flex items-center justify-between text-xs text-[#C10007]">
              <span>{addError}</span>
              <button
                type="button"
                onClick={() => handleAddToCart(false)}
                className="underline font-bold cursor-pointer"
              >
                Thử lại
              </button>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (3 cols): GearVN Red Ưu đãi đi kèm + DỊCH VỤ VIP TECHGEAR */}
        <div className="lg:col-span-3 space-y-4">
          {/* Red-tinted Ưu đãi đi kèm */}
          <div className="rounded-[8px] bg-[#FEF2F2] border border-[#FECACA] p-4 space-y-2.5">
            <h3 className="text-[13px] font-extrabold uppercase text-[#C10007] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>Cam kết chính hãng</span>
            </h3>
            <ul className="space-y-2 text-xs text-[#262626]">
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-[#C10007] shrink-0 mt-0.5 stroke-[2.5]" />
                <span>Mới 100%, nguyên seal từ nhà sản xuất</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-[#C10007] shrink-0 mt-0.5 stroke-[2.5]" />
                <span>Đầy đủ hóa đơn VAT điện tử cho doanh nghiệp</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-[#C10007] shrink-0 mt-0.5 stroke-[2.5]" />
                <span>Kiểm tra hàng trước khi thanh toán COD</span>
              </li>
            </ul>
          </div>

          {/* DỊCH VỤ VIP TECHGEAR */}
          <div className="rounded-[8px] bg-white border border-[#E5E5E5] overflow-hidden">
            <div className="px-4 py-2.5 bg-[#0A0A0A] text-white text-xs font-extrabold uppercase tracking-wide">
              Dịch vụ VIP TechGear
            </div>
            <div className="p-4 space-y-3 text-xs text-[#262626]">
              <div className="flex items-start gap-2.5">
                <Truck className="w-4 h-4 text-[#C10007] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Giao hỏa tốc 2–4 giờ</p>
                  <p className="text-[#666666] text-[11px]">
                    Miễn phí giao hàng toàn quốc đơn từ 1Tr
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <RefreshCw className="w-4 h-4 text-[#C10007] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">1 đổi 1 trong 30 ngày</p>
                  <p className="text-[#666666] text-[11px]">
                    Đổi mới ngay nếu có lỗi từ nhà sản xuất
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Wrench className="w-4 h-4 text-[#C10007] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Kỹ thuật tận nơi & Vệ sinh</p>
                  <p className="text-[#666666] text-[11px]">
                    Hỗ trợ bảo dưỡng PC/Laptop miễn phí
                  </p>
                </div>
              </div>
              <div className="pt-2.5 border-t border-[#E5E5E5] flex items-center gap-2.5">
                <Headphones className="w-4 h-4 text-[#C10007] shrink-0" />
                <div>
                  <span className="text-[#666666]">Tư vấn miễn phí: </span>
                  <a
                    href="tel:19001000"
                    className="font-extrabold text-[#C10007] hover:underline"
                  >
                    1900.1000
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================================
          BELOW FOLD: DESCRIPTION & TECHNICAL SPECIFICATION TABLE
         ================================================================= */}
      <section
        id="specs-section"
        className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-6"
      >
        <div className="lg:col-span-7 bg-white border border-[#E5E5E5] rounded-[8px] p-5 space-y-4">
          <h2 className="text-base font-bold text-[#1A1A1A] pb-3 border-b border-[#E5E5E5]">
            Đánh giá &amp; Mô tả sản phẩm
          </h2>
          <p className="text-sm text-[#404040] leading-relaxed">
            {cleanDescription}
          </p>
          {specRows.length > 0 && (
            <div className="pt-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#1A1A1A] mb-2.5">
                Điểm nhấn cấu hình
              </h3>
              <ul className="space-y-1.5 text-[13px] text-[#333333]">
                {specRows.slice(0, 6).map((row) => (
                  <li key={`${row.label}-${row.value}`} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#C10007] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[#1A1A1A]">{row.label}:</strong>{" "}
                      {row.value}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E5E5E5] rounded-[8px] p-5">
          <h2 className="text-base font-bold text-[#1A1A1A] pb-3 mb-3 border-b border-[#E5E5E5]">
            Thông số kỹ thuật
          </h2>
          <table className="w-full text-xs border-collapse">
            <tbody className="divide-y divide-[#EAEAEA]">
              <tr className="bg-[#FAFAFA]">
                <td className="py-2.5 px-3 font-semibold text-[#666666] w-2/5">
                  Mã sản phẩm (SKU)
                </td>
                <td className="py-2.5 px-3 font-mono font-bold text-[#1A1A1A]">
                  {product.sku || `TG-${String(product.id).padStart(5, "0")}`}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold text-[#666666]">
                  Danh mục
                </td>
                <td className="py-2.5 px-3 font-semibold text-[#1A1A1A]">
                  {product.category?.name || "Thiết bị công nghệ"}
                </td>
              </tr>
              <tr className="bg-[#FAFAFA]">
                <td className="py-2.5 px-3 font-semibold text-[#666666]">
                  Tình trạng kho
                </td>
                <td className="py-2.5 px-3 font-mono font-bold text-[#1A1A1A]">
                  {product.stockQuantity > 0
                    ? `Còn ${product.stockQuantity} sản phẩm`
                    : "Tạm hết hàng"}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-semibold text-[#666666]">
                  Bảo hành
                </td>
                <td className="py-2.5 px-3 font-bold text-[#16A34A]">
                  Chính hãng 24 tháng · Đổi mới 30 ngày
                </td>
              </tr>
              {specRows.map((row, i) => (
                <tr
                  key={`${row.label}-${i}`}
                  className={i % 2 === 0 ? "bg-[#FAFAFA]" : ""}
                >
                  <td className="py-2.5 px-3 font-semibold text-[#666666]">
                    {row.label}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-[#1A1A1A]">
                    {row.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Related Products Shelf */}
      {relatedProducts.length > 0 && (
        <section className="bg-white border border-[#E5E5E5] rounded-[8px] p-4 sm:p-5 mb-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-lg font-bold text-[#1A1A1A]">
              Sản phẩm tương tự
            </h2>
            {product.category && (
              <Link
                href={`/category/${product.category.id}`}
                className="inline-flex items-center gap-0.5 text-[13px] font-semibold text-[#155DFC] hover:text-[#C10007]"
              >
                <span>Xem thêm {product.category.name}</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {relatedProducts.map((peer) => (
              <ProductCard key={peer.id} product={peer} />
            ))}
          </div>
        </section>
      )}
    </CustomerShell>
  );
}
