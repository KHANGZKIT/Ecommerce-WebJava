"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { X, ArrowLeft, GitCompareArrows, ArrowRight, Sparkles, Loader2, CheckCircle2, AlertCircle, Trophy } from "lucide-react";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { useCompare } from "@/components/catalog/CompareContext";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { getProductByIdApi } from "@/lib/api/catalog";
import { analyzeAiCompareApi } from "@/lib/api/ai";
import { AiCompareResponse } from "@/lib/ai/types";
import { ProductDto } from "@/types/catalog";
import { extractSpecChips } from "@/lib/formatProduct";

const COMPARE_PRIORITIES = [
  "Cân bằng hiệu năng / giá",
  "Gaming FPS / AAA",
  "Lập trình & CNTT",
  "Đồ họa & Dựng phim",
  "Tối ưu ngân sách",
];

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
  const [priority, setPriority] = useState(COMPARE_PRIORITIES[0]);
  const [aiResult, setAiResult] = useState<AiCompareResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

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

  useEffect(() => {
    setAiResult(null);
    setAiError(null);
  }, [idsKey, priority]);

  const handleRunAiCompare = async () => {
    if (products.length < 2 || aiLoading) return;
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await analyzeAiCompareApi({
        productIds: products.map((p) => p.id),
        priority,
      });
      setAiResult(res);
    } catch (err) {
      setAiError(
        err instanceof Error ? err.message : "Không thể phân tích so sánh lúc này."
      );
    } finally {
      setAiLoading(false);
    }
  };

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

      {/* AI + RAG Comparison Advisor */}
      {!loading && products.length >= 2 && (
        <section className="bg-white border border-[#E5E5E5] rounded-[8px] overflow-hidden">
          <div className="px-5 py-4 bg-[#FAFAFA] border-b border-[#E5E5E5] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C10007]" />
                <h2 className="font-display text-base sm:text-lg font-extrabold text-[#1A1A1A]">
                  AI Phân tích &amp; Gợi ý chọn máy
                </h2>
                <span className="px-1.5 py-0.5 rounded-[3px] bg-[#0A0A0A] text-[#FFD500] text-[9.5px] font-black uppercase">
                  RAG
                </span>
              </div>
              <p className="text-xs text-[#666666]">
                Chọn tiêu chí ưu tiên để AI đối chiếu trực tiếp thông số &amp; giá bán thật từ CSDL.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {COMPARE_PRIORITIES.map((item) => {
                const active = priority === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setPriority(item)}
                    className={`h-8 px-3 rounded-[4px] text-xs font-semibold cursor-pointer transition-colors ${
                      active
                        ? "bg-[#0A0A0A] text-white border border-[#0A0A0A]"
                        : "bg-white text-[#262626] border border-[#D9D9D9] hover:border-[#C10007] hover:text-[#C10007]"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleRunAiCompare}
                disabled={aiLoading}
                className="tg-press h-8 px-4 rounded-[6px] bg-[#C10007] hover:bg-[#9F0712] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Đang phân tích...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Phân tích bằng AI</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="p-5">
            {aiError && (
              <div className="p-3 rounded-[6px] bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{aiError}</span>
              </div>
            )}

            {!aiResult && !aiLoading && !aiError && (
              <p className="text-xs sm:text-sm text-[#666666]">
                Nhấn <strong>&ldquo;Phân tích bằng AI&rdquo;</strong> để nhận bảng điểm ưu/nhược điểm và khuyến nghị chiếc máy phù hợp nhất theo tiêu chí <strong>{priority}</strong>.
              </p>
            )}

            {aiResult && (
              <div className="space-y-4">
                {/* Winner Banner */}
                <div className="p-4 rounded-[8px] bg-[#0A0A0A] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#FFD500] uppercase tracking-wider">
                      <Trophy className="w-3.5 h-3.5" />
                      <span>Khuyến nghị tốt nhất</span>
                    </div>
                    <h3 className="text-base font-extrabold leading-snug">
                      {aiResult.recommendedProductName || aiResult.summary}
                    </h3>
                    <p className="text-xs text-white/80 leading-relaxed">
                      {aiResult.reason || aiResult.summary}
                    </p>
                  </div>
                  {aiResult.recommendedProductId && (
                    <Link
                      href={`/products/${aiResult.recommendedProductId}`}
                      className="shrink-0 inline-flex items-center gap-1.5 h-9 px-4 rounded-[6px] bg-[#C10007] hover:bg-[#9F0712] text-white text-xs font-bold"
                    >
                      <span>Xem máy này</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>

                {/* Per-product Breakdown */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {aiResult.breakdown.map((item) => {
                    const isWinner = item.productId === aiResult.recommendedProductId;
                    return (
                      <div
                        key={item.productId}
                        className={`rounded-[8px] border p-4 flex flex-col gap-2.5 ${
                          isWinner
                            ? "border-[#C10007] bg-[#FEF2F2]/40"
                            : "border-[#E5E5E5] bg-white"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-[13px] font-bold text-[#1A1A1A] line-clamp-2 leading-snug">
                            {item.productName}
                          </h4>
                          <span
                            className={`shrink-0 px-2 py-0.5 rounded-[4px] text-[11px] font-extrabold tabular-nums ${
                              isWinner
                                ? "bg-[#C10007] text-white"
                                : "bg-[#F5F5F5] text-[#262626]"
                            }`}
                          >
                            {item.score}/100
                          </span>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10.5px] font-bold text-emerald-700 uppercase">
                            Ưu điểm
                          </span>
                          {item.pros.map((pro, i) => (
                            <p
                              key={i}
                              className="text-xs text-[#262626] flex items-start gap-1.5 leading-snug"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{pro}</span>
                            </p>
                          ))}
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10.5px] font-bold text-[#737373] uppercase">
                            Cân nhắc
                          </span>
                          {item.cons.map((con, i) => (
                            <p
                              key={i}
                              className="text-xs text-[#525252] flex items-start gap-1.5 leading-snug"
                            >
                              <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                              <span>{con}</span>
                            </p>
                          ))}
                        </div>

                        <div className="mt-auto pt-2 border-t border-[#F0F0F0] text-[11px] font-semibold text-[#525252]">
                          Phù hợp: <span className="text-[#1A1A1A]">{item.bestFor}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Engine Meta & Citations */}
                <div className="pt-2 border-t border-[#F0F0F0] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#737373]">
                  <span>
                    Nguồn dữ liệu: {aiResult.citations.map((c) => c.source).join(" · ")}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {aiResult.mode === "gemini-rag" ? "Gemini RAG" : "RAG Phân tích thông số"} ·{" "}
                    {aiResult.latencyMs}ms
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>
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
