"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { X, ArrowLeft, GitCompareArrows, ArrowRight } from "lucide-react";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { useCompare } from "@/components/catalog/CompareContext";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { getProductByIdApi } from "@/lib/api/catalog";
import { ProductDto } from "@/types/catalog";
import { extractSpecChips } from "@/lib/formatProduct";

function formatNumberVi(price: number) {
  return new Intl.NumberFormat("vi-VN").format(price);
}

function parseStructuredSpecs(product: ProductDto) {
  const text = `${product.name} ${product.description || ""}`;

  const cpuMatch = text.match(
    /(Apple\s+M\d(?:\s+(?:Pro|Max|Ultra))?|(?:Intel\s+)?(?:Core\s+)?(?:Ultra\s+[579]|i[3579])(?:\s*[-]?\s*\d{3,5}[A-Z]{0,2})?|Ryzen\s+[3579]\s*\d{3,4}[A-Z]{0,2}|Snapdragon\s+\d+(?:\s+Gen\s+\d+)?|Dimensity\s+\d+|A1\d\s*(?:Pro|Bionic)?)/i
  );
  const ramMatch = text.match(
    /(\d{1,3}\s*GB)(?:\s*RAM|\s*\/\s*\d|\s*DDR|\s*LPDDR)/i
  );
  const storageMatch = text.match(
    /(?:\d{1,3}\s*GB\s*\/\s*)?(\d{3,4}\s*GB|\d\s*TB)(?:\s*(?:SSD|NVMe|UFS))?/i
  );
  const gpuMatch = text.match(
    /(RTX\s*\d{4}(?:\s*Ti|\s*Super)?|GTX\s*\d{4}|Radeon\s+RX\s*\d{4}|Iris\s+Xe|Apple\s+GPU)/i
  );
  const displayMatch = text.match(
    /(\d{1,2}(?:\.\d)?\s*(?:"|inch)\s*(?:OLED|AMOLED|IPS|Mini\s*LED|Retina|4K|2K|FHD|QHD)?(?:\s*\d{2,3}Hz)?)/i
  );
  const connMatch = text.match(
    /(5G|Wi-Fi\s*6E?|Wi-Fi\s*7|Bluetooth\s*5\.\d|USB-C|Thunderbolt\s*\d|2\.4GHz)/i
  );

  return {
    category: product.category?.name || "—",
    price: `${formatNumberVi(product.price)}₫`,
    stock: product.stockQuantity > 0 ? `Còn ${product.stockQuantity}` : "Hết hàng",
    cpu: cpuMatch ? cpuMatch[1].trim() : "—",
    ram: ramMatch ? ramMatch[1].toUpperCase().replace(/\s+/g, "") : "—",
    storage: storageMatch ? storageMatch[1].toUpperCase().replace(/\s+/g, "") : "—",
    gpu: gpuMatch ? gpuMatch[1].trim() : "—",
    display: displayMatch ? displayMatch[1].trim() : "—",
    connectivity: connMatch ? connMatch[1].trim() : "—",
    tags: extractSpecChips(product).slice(0, 4).join(" · ") || "—",
  };
}

const SPEC_ROWS: {
  key: keyof ReturnType<typeof parseStructuredSpecs>;
  label: string;
}[] = [
  { key: "price", label: "Giá bán" },
  { key: "category", label: "Danh mục" },
  { key: "stock", label: "Tình trạng kho" },
  { key: "cpu", label: "Vi xử lý / Chip" },
  { key: "ram", label: "Bộ nhớ RAM" },
  { key: "storage", label: "Lưu trữ" },
  { key: "gpu", label: "Đồ họa / GPU" },
  { key: "display", label: "Màn hình" },
  { key: "connectivity", label: "Kết nối" },
  { key: "tags", label: "Thông số nổi bật" },
];

function CompareContent() {
  const searchParams = useSearchParams();
  const { items, removeItem, clearAll } = useCompare();
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [loading, setLoading] = useState(true);

  const idsQuery = searchParams.get("ids");
  const targetIds = idsQuery
    ? idsQuery
        .split(",")
        .map((x) => Number(x.trim()))
        .filter((n) => !isNaN(n) && n > 0)
        .slice(0, 3)
    : items.map((i) => i.id).slice(0, 3);

  const idsKey = targetIds.join(",");

  useEffect(() => {
    if (!idsKey) {
      setProducts([]);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    const idList = idsKey.split(",").map(Number);
    Promise.allSettled(idList.map((id) => getProductByIdApi(id)))
      .then((results) => {
        if (!active) return;
        const loaded = results
          .filter(
            (r): r is PromiseFulfilledResult<ProductDto> =>
              r.status === "fulfilled"
          )
          .map((r) => r.value);
        setProducts(loaded);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [idsKey]);

  const parsedList = products.map((p) => parseStructuredSpecs(p));

  return (
    <div className="space-y-4">
      <Breadcrumbs
        items={[
          { label: "Cửa hàng", href: "/shop" },
          { label: "So sánh cấu hình", isCurrent: true },
        ]}
      />

      <div className="bg-white border border-[#E5E5E5] rounded-[8px] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#1A1A1A]">
            So sánh cấu hình thiết bị
          </h1>
          <p className="text-xs sm:text-[13px] text-[#666666] mt-1">
            Các thông số khác biệt so với sản phẩm đầu tiên được đánh dấu nền đỏ nhạt giúp bạn chọn cấu hình tối ưu.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-[6px] border border-[#D9D9D9] hover:border-[#C10007] hover:text-[#C10007] bg-white text-xs font-semibold text-[#1A1A1A] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Thêm sản phẩm</span>
          </Link>
          {products.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="h-9 px-4 rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] text-xs font-bold text-[#C10007] hover:bg-[#FEE2E2] cursor-pointer transition-colors"
            >
              Xóa tất cả
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-[#E5E5E5] rounded-[8px] p-12 text-center text-sm font-medium text-[#666666] animate-pulse">
          Đang tải bảng so sánh cấu hình...
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white border border-[#E5E5E5] rounded-[8px] p-10 text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-[8px] bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center text-[#C10007]">
            <GitCompareArrows className="w-7 h-7" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#1A1A1A]">
            Chưa có sản phẩm nào trong danh sách so sánh
          </h2>
          <p className="text-sm text-[#666666] max-w-md mx-auto">
            Nhấn &ldquo;+ So sánh&rdquo; trên tối đa 3 thẻ sản phẩm để đối chiếu trực tiếp cấu hình CPU, GPU, RAM, SSD và giá bán.
          </p>
          <Link
            href="/shop"
            className="tg-press inline-flex items-center gap-2 h-10 px-6 rounded-[6px] bg-[#C10007] hover:bg-[#9F0712] text-white text-sm font-bold"
          >
            <span>Chọn sản phẩm tại cửa hàng</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-[#E5E5E5] rounded-[8px] overflow-x-auto">
          <table className="w-full border-collapse min-w-[680px]">
            <thead className="bg-white border-b border-[#E5E5E5]">
              <tr>
                <th className="w-48 p-4 text-left align-bottom bg-[#F5F5F5] border-r border-[#E5E5E5] text-xs font-bold uppercase tracking-wider text-[#666666]">
                  Thông số ({products.length}/3)
                </th>
                {products.map((prod, idx) => (
                  <th
                    key={prod.id}
                    className="p-4 text-left align-top border-r last:border-r-0 border-[#E5E5E5] min-w-[220px]"
                  >
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-[4px] bg-[#FEF2F2] font-mono text-[10.5px] font-bold text-[#C10007]">
                        #{idx + 1} · TG-{String(prod.id).padStart(4, "0")}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(prod.id)}
                        className="w-7 h-7 rounded-[4px] hover:bg-[#F5F5F5] flex items-center justify-center text-[#8C8C8C] hover:text-[#C10007] cursor-pointer"
                        aria-label={`Bỏ ${prod.name}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <Link
                      href={`/products/${prod.id}`}
                      className="block aspect-[4/3] w-full max-h-36 mb-3 rounded-[6px] bg-[#FAFAFA] flex items-center justify-center p-2.5"
                    >
                      {prod.imageUrl && (
                        <img
                          src={prod.imageUrl}
                          alt={prod.name}
                          className="max-h-full max-w-full object-contain"
                        />
                      )}
                    </Link>
                    <Link
                      href={`/products/${prod.id}`}
                      className="text-[13px] font-bold text-[#1A1A1A] hover:text-[#C10007] line-clamp-2 leading-snug"
                    >
                      {prod.name}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E5E5E5]">
              {SPEC_ROWS.map((row, rIdx) => {
                const baseVal = parsedList[0]?.[row.key];
                const isZebra = rIdx % 2 === 1;
                return (
                  <tr
                    key={row.key}
                    className={isZebra ? "bg-[#FAFAFA]" : "bg-white"}
                  >
                    <td className="p-3.5 border-r border-[#E5E5E5] text-xs font-bold text-[#525252] bg-[#F5F5F5]">
                      {row.label}
                    </td>
                    {parsedList.map((spec, colIdx) => {
                      const val = spec[row.key];
                      const differs =
                        colIdx > 0 &&
                        val !== baseVal &&
                        val !== "—" &&
                        baseVal !== "—";
                      return (
                        <td
                          key={`${row.key}-${colIdx}`}
                          className={`p-3.5 border-r last:border-r-0 border-[#E5E5E5] text-[13px] ${
                            row.key === "price"
                              ? "font-extrabold text-[#C10007] text-[15px] tabular-nums"
                              : "text-[#1A1A1A]"
                          } ${differs ? "bg-[#FEF2F2] font-semibold" : ""}`}
                        >
                          {val}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function ComparePage() {
  return (
    <CustomerShell>
      <Suspense
        fallback={
          <div className="p-12 text-center text-sm text-[#666666]">
            Đang tải trang so sánh...
          </div>
        }
      >
        <CompareContent />
      </Suspense>
    </CustomerShell>
  );
}
