"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import { toast } from "sonner";

export function TrustAndNewsletter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      toast.error("Vui lòng nhập địa chỉ email hợp lệ");
      return;
    }
    setSubscribed(true);
    setEmail("");
    toast.success("Đăng ký nhận bản tin khuyến mãi TechGear thành công!");
  };

  return (
    <section
      aria-label="Đăng ký nhận khuyến mãi TechGear"
      className="rounded-[8px] bg-[#0A0A0A] border border-[#262626] px-5 py-6 sm:px-8 sm:py-7"
    >
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
        <div className="flex items-start gap-3.5 max-w-lg">
          <div className="w-11 h-11 rounded-[8px] bg-[#C10007] text-white flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-white tracking-tight">
              Đăng ký nhận Voucher & Deal Flash Sale TechGear
            </h2>
            <p className="text-xs sm:text-[13px] text-[#A3A3A3] mt-1 leading-relaxed">
              Nhận sớm mã giảm giá PC/Laptop, ưu đãi độc quyền thành viên và lịch ra mắt sản phẩm mới.
            </p>
          </div>
        </div>

        <div className="w-full lg:w-auto lg:min-w-[420px]">
          {subscribed ? (
            <div className="flex items-center gap-2.5 h-11 px-4 rounded-[6px] bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Đã đăng ký thành công! Kiểm tra email để nhận voucher.</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-0 bg-white rounded-[6px] overflow-hidden"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Nhập email của bạn để nhận ưu đãi..."
                aria-label="Địa chỉ email đăng ký nhận tin"
                className="flex-1 h-11 px-4 text-sm text-[#1A1A1A] placeholder:text-[#737373] bg-transparent outline-none"
              />
              <button
                type="submit"
                className="tg-press h-11 px-6 bg-[#C10007] hover:bg-[#9F0712] text-white text-sm font-bold cursor-pointer shrink-0 uppercase tracking-wide"
              >
                Đăng ký
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
