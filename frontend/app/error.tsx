"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { CustomerShell } from "@/components/layout/CustomerShell";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Root error boundary caught error:", error);
  }, [error]);

  return (
    <CustomerShell className="py-12">
      <div className="max-w-xl mx-auto my-8 p-8 sm:p-10 tg-card text-center">
        <div className="w-16 h-16 mx-auto mb-5 rounded-[8px] bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center text-[#C10007]">
          <AlertTriangle className="w-7 h-7" />
        </div>

        <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--ink)] mb-2 tracking-tight">
          Đã xảy ra sự cố không mong muốn
        </h1>

        <p className="text-sm text-[var(--ink-muted)] leading-relaxed mb-6">
          Hệ thống gặp gián đoạn tạm thời khi kết nối hoặc tải dữ liệu. Bạn có thể nhấn thử lại hoặc quay về trang chủ.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="tg-press inline-flex items-center gap-2 px-6 py-2.5 bg-[#C10007] hover:bg-[#9F0712] text-white text-sm font-bold rounded-[6px] cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Thử lại ngay</span>
          </button>

          <Link
            href="/"
            className="tg-press inline-flex items-center px-5 py-2.5 bg-white hover:bg-[#F5F5F5] text-[#1A1A1A] border border-[#D9D9D9] text-sm font-semibold rounded-[6px]"
          >
            Quay về trang chủ
          </Link>
        </div>
      </div>
    </CustomerShell>
  );
}
