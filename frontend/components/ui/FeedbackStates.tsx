import React from "react";
import { PackageOpen, AlertTriangle, RefreshCw } from "lucide-react";

export function LoadingSkeleton({
  className = "",
  rows = 3,
}: {
  className?: string;
  rows?: number;
}) {
  return (
    <div
      className={`space-y-3 animate-pulse ${className}`}
      role="status"
      aria-label="Đang tải dữ liệu"
    >
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-9 bg-[#F0F0F0] rounded-[6px] w-full"
          style={{ opacity: Math.max(0.35, 1 - i * 0.14) }}
        />
      ))}
      <span className="sr-only">Đang tải...</span>
    </div>
  );
}

export function ProductGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3"
      role="status"
      aria-label="Đang tải danh sách sản phẩm"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white border border-[#E5E5E5] rounded-[8px] p-3 flex flex-col animate-pulse"
        >
          <div className="aspect-[4/3] bg-[#F5F5F5] rounded-[6px] mb-3" />
          <div className="h-3.5 w-4/5 bg-[#EEEEEE] rounded mb-1.5" />
          <div className="h-3 w-3/5 bg-[#EEEEEE] rounded mb-2.5" />
          <div className="h-12 bg-[#F5F5F5] rounded-[6px] mb-3" />
          <div className="mt-auto pt-2 flex justify-between items-center">
            <div className="h-5 w-24 bg-[#EEEEEE] rounded" />
            <div className="h-7 w-7 bg-[#EEEEEE] rounded-[4px]" />
          </div>
        </div>
      ))}
      <span className="sr-only">Đang tải sản phẩm...</span>
    </div>
  );
}

export function EmptyState({
  title = "Không tìm thấy dữ liệu",
  message = "Không có mục nào phù hợp với yêu cầu của bạn.",
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
}: {
  title?: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}) {
  return (
    <div className="w-full py-12 px-6 text-center bg-white border border-[#E5E5E5] rounded-[8px]">
      <div className="w-12 h-12 mx-auto mb-4 rounded-[8px] bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center text-[#C10007]">
        <PackageOpen className="w-6 h-6 stroke-[1.7]" />
      </div>
      <h3 className="text-base sm:text-lg font-bold text-[#1A1A1A] mb-1.5">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-[#666666] max-w-md mx-auto mb-5 leading-relaxed">
        {message}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center justify-center text-sm font-semibold px-6 py-2.5 rounded-[6px] bg-[#C10007] text-white hover:bg-[#9F0712] active:scale-[0.98] transition-colors cursor-pointer"
          >
            {actionLabel}
          </button>
        )}
        {secondaryActionLabel && onSecondaryAction && (
          <button
            type="button"
            onClick={onSecondaryAction}
            className="inline-flex items-center justify-center text-sm font-semibold px-5 py-2.5 rounded-[6px] bg-white border border-[#D9D9D9] text-[#1A1A1A] hover:border-[#C10007] hover:text-[#C10007] active:scale-[0.98] transition-colors cursor-pointer"
          >
            {secondaryActionLabel}
          </button>
        )}
      </div>
    </div>
  );
}

export function ErrorState({
  title = "Không thể tải dữ liệu",
  message = "Đã xảy ra sự cố kết nối máy chủ. Vui lòng thử lại sau.",
  onRetry,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="w-full py-10 px-6 text-center bg-white border border-[#FECACA] rounded-[8px]">
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-[8px] bg-[#FEF2F2] text-[#C10007] mb-3.5 border border-[#FECACA]">
        <AlertTriangle className="w-5 h-5" />
      </div>
      <h3 className="text-base sm:text-lg font-bold text-[#1A1A1A] mb-1.5">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-[#666666] max-w-md mx-auto mb-5 leading-relaxed">
        {message}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 text-sm font-semibold px-6 py-2.5 rounded-[6px] bg-[#C10007] text-white hover:bg-[#9F0712] active:scale-[0.98] transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Thử lại</span>
        </button>
      )}
    </div>
  );
}
