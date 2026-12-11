import React from "react";
import Link from "next/link";
import { CustomerShell } from "@/components/layout/CustomerShell";

export default function NotFound() {
  return (
    <CustomerShell className="py-16">
      <div className="max-w-lg mx-auto text-center p-8 sm:p-12 tg-card">
        <div className="w-16 h-16 mx-auto mb-5 rounded-[8px] bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center text-[#C10007] font-extrabold text-xl font-mono">
          404
        </div>

        <h1 className="font-display text-2xl font-extrabold text-[var(--ink)] mb-2 tracking-tight">
          Trang không tìm thấy
        </h1>

        <p className="text-sm text-[var(--ink-muted)] leading-relaxed mb-6">
          Địa chỉ trang bạn đang tìm kiếm không tồn tại, đã bị đổi tên hoặc tạm thời gỡ bỏ khỏi hệ thống TechGear.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="tg-press inline-flex items-center px-6 py-2.5 bg-[#C10007] hover:bg-[#9F0712] text-white text-sm font-bold rounded-[6px]"
          >
            Về trang chủ
          </Link>
          <Link
            href="/shop"
            className="tg-press inline-flex items-center px-5 py-2.5 bg-white hover:bg-[#F5F5F5] text-[#1A1A1A] border border-[#D9D9D9] text-sm font-semibold rounded-[6px]"
          >
            Khám phá sản phẩm
          </Link>
        </div>
      </div>
    </CustomerShell>
  );
}
