"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const PROMO_STRIP_BANNERS = [
  {
    id: "promo-keyboard",
    badge: "GIẢM ĐẾN 35%",
    title: "Bàn Phím Cơ Custom",
    subtitle: "Hot-swap • Rapid Trigger",
    href: "/category/8",
    image: "/img/gvn/cats/cat-keyboard.jpg",
    bgClass: "bg-gradient-to-br from-[#1A0508] to-[#520810]",
  },
  {
    id: "promo-monitor",
    badge: "BẢO HÀNH 1 ĐỔI 1",
    title: "Màn Hình Gaming 2K",
    subtitle: "Fast IPS • 200Hz – 255Hz",
    href: "/category/11",
    image: "/img/gvn/cats/cat-monitor-real.jpg",
    bgClass: "bg-gradient-to-br from-[#12141A] to-[#262934]",
  },
  {
    id: "promo-headset",
    badge: "DEAL ÂM THANH",
    title: "Tai Nghe & Chuột Pro",
    subtitle: "Logitech • Razer • Sony",
    href: "/category/10",
    image: "/img/gvn/cats/cat-headset.jpg",
    bgClass: "bg-gradient-to-br from-[#1E1308] to-[#4A2506]",
  },
  {
    id: "promo-pc",
    badge: "TẶNG GEAR 2TR",
    title: "Build PC Gaming",
    subtitle: "RTX 50 Series • Lắp miễn phí",
    href: "/category/16",
    image: "/img/gvn/cats/cat-laptop.png",
    bgClass: "bg-gradient-to-br from-[#14080A] to-[#3B0A10]",
  },
];

export function DualPromoBanners() {
  return (
    <section
      aria-label="Khuyến mãi nổi bật theo ngành hàng"
      className="grid grid-cols-2 lg:grid-cols-4 gap-3"
    >
      {PROMO_STRIP_BANNERS.map((banner) => (
        <Link
          key={banner.id}
          href={banner.href}
          className={`group relative flex items-center justify-between aspect-[2/1] rounded-[8px] overflow-hidden border border-[#261A1C] ${banner.bgClass} px-3.5 py-3 hover:border-[#C10007] hover:shadow-md transition-all`}
        >
          <div className="flex flex-col justify-between h-full max-w-[60%] z-10">
            <div>
              <span className="inline-block px-1.5 py-0.5 rounded-[3px] bg-[#FFD500] text-[#0A0A0A] text-[9px] font-extrabold tracking-[0.04em] uppercase">
                {banner.badge}
              </span>
              <h3 className="text-white font-bold text-[13px] sm:text-[14px] leading-[1.2] mt-1.5">
                {banner.title}
              </h3>
              <p className="text-white/70 text-[10px] sm:text-[11px] leading-[1.3] mt-0.5 line-clamp-1">
                {banner.subtitle}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold text-[#FFD500] group-hover:underline">
              Xem ngay
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>

          <div className="w-[36%] h-[78%] rounded-[6px] bg-white p-1.5 flex items-center justify-center shrink-0 shadow-sm overflow-hidden">
            <img
              src={banner.image}
              alt={banner.title}
              className="max-w-full max-h-full object-contain group-hover:scale-[1.06] transition-transform duration-300"
              loading="lazy"
            />
          </div>
        </Link>
      ))}
    </section>
  );
}
