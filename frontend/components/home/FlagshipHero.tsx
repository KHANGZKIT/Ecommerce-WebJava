"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ShieldCheck,
  Truck,
  Zap,
} from "lucide-react";
import { ProductDto } from "@/types/catalog";

interface FlagshipHeroProps {
  flagships?: ProductDto[];
}

interface HeroSlide {
  id: string;
  eyebrow: string;
  titleLine1: string;
  titleAccent: string;
  subtitle: string;
  ctaLabel: string;
  href: string;
  image: string;
  imageMode: "cover" | "product";
  badge: string;
  perks: string[];
  gradientClass: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "techgear-rtx50",
    eyebrow: "TECHGEAR FLAGSHIP • CHÍNH HÃNG 100%",
    titleLine1: "LAPTOP GAMING & AI",
    titleAccent: "GIẢM ĐẾN 5.000.000₫",
    subtitle:
      "Thế hệ RTX 50 Series & Intel Core Ultra mới nhất. Trả góp 0%, thu cũ đổi mới trợ giá cao, giao nhanh nội thành 2H.",
    ctaLabel: "Mua ngay ưu đãi",
    href: "/category/1",
    image: "/img/redesign/hero-flagship.jpg",
    imageMode: "cover",
    badge: "HOTLINE 1900.1000",
    perks: ["Giao siêu tốc 2H", "Bảo hành 1 đổi 1", "Trả góp 0%"],
    gradientClass:
      "from-[#090B10] via-[#170508]/92 to-[#090B10]/30",
  },
  {
    id: "techgear-pc-build",
    eyebrow: "BUILD PC GAMING • SHOWROOM HÀ NỘI",
    titleLine1: "PC RTX 5060 / 5070",
    titleAccent: "TẶNG COMBO GEAR 2TR",
    subtitle:
      "Linh kiện chính hãng ASUS, MSI, Gigabyte. Lắp ráp đi dây chuẩn phòng máy, vệ sinh bảo dưỡng miễn phí trọn đời.",
    ctaLabel: "Xem cấu hình PC",
    href: "/category/16",
    image: "/img/gvn/cats/cat-laptop.png",
    imageMode: "product",
    badge: "BẢO HÀNH TẠI NHÀ",
    perks: ["Lắp đặt miễn phí", "Test game thực tế", "Xuất VAT đầy đủ"],
    gradientClass:
      "from-[#120406] via-[#2A060B] to-[#0E0F14]",
  },
  {
    id: "techgear-audio-gear",
    eyebrow: "GAMING GEAR & AUDIO • FLASH SALE",
    titleLine1: "PHÍM CƠ • TAI NGHE PRO",
    titleAccent: "ƯU ĐÃI SỐC ĐẾN 45%",
    subtitle:
      "Logitech G, Razer, Sony, ASUS ROG chính hãng. Nâng cấp góc máy chuẩn Esports với mức giá tốt nhất tuần.",
    ctaLabel: "Khám phá Gear",
    href: "/category/10",
    image: "/img/redesign/promo-flash.jpg",
    imageMode: "cover",
    badge: "DEAL ĐỘC QUYỀN",
    perks: ["Đổi mới 30 ngày", "Freeship toàn quốc", "Chính hãng VN"],
    gradientClass:
      "from-[#0B0C10] via-[#1C0609]/92 to-[#0B0C10]/35",
  },
];

const RIGHT_SUB_BANNERS = [
  {
    id: "sub-laptop-ai",
    tag: "LAPTOP CHÍNH HÃNG",
    title: "Laptop Gaming & Đồ Họa",
    highlight: "Giảm đến 3.000.000₫",
    note: "Tặng Balo + Chuột Gaming",
    href: "/category/1",
    image: "/img/gvn/cats/cat-laptop-real.jpg",
    bgClass: "bg-gradient-to-br from-[#16181E] via-[#1F0B0E] to-[#36070C]",
    accentClass: "text-[#FFD500]",
  },
  {
    id: "sub-monitor-hz",
    tag: "MÀN HÌNH ESPORTS",
    title: "Màn Hình 2K 200Hz+",
    highlight: "Giá chỉ từ 2.590.000₫",
    note: "Bảo hành điểm chết 1 đổi 1",
    href: "/category/11",
    image: "/img/gvn/cats/cat-monitor-real.jpg",
    bgClass: "bg-gradient-to-br from-[#111318] via-[#1A1C24] to-[#2B080D]",
    accentClass: "text-[#FFD500]",
  },
];

export function FlagshipHero({ flagships: _flagships }: FlagshipHeroProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [
    Autoplay({ delay: 6000, stopOnInteraction: false }),
  ]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <section
      aria-label="Banner khuyến mãi nổi bật TechGear"
      className="w-full"
    >
      {/* COHESIVE TECHGEAR 2:1 HERO BENTO GRID (Left 8 cols Slider + Right 4 cols 2 Stacked Banners) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-stretch">
        {/* LEFT (8 cols): Main 2:1 Hero Banner Carousel */}
        <div className="lg:col-span-8 relative group rounded-[8px] overflow-hidden bg-[#0A0A0A] border border-[#222226] shadow-sm">
          <div className="overflow-hidden w-full h-full" ref={emblaRef}>
            <div className="flex">
              {HERO_SLIDES.map((slide, idx) => (
                <Link
                  key={slide.id}
                  href={slide.href}
                  className="flex-[0_0_100%] min-w-0 relative block aspect-[2/1] bg-[#0A0A0A] overflow-hidden"
                >
                  {/* Background Visual */}
                  {slide.imageMode === "cover" ? (
                    <>
                      <img
                        src={slide.image}
                        alt={`${slide.titleLine1} ${slide.titleAccent}`}
                        className="absolute inset-0 w-full h-full object-cover object-right scale-[1.01] transition-transform duration-700 group-hover:scale-[1.03]"
                        loading={idx === 0 ? "eager" : "lazy"}
                      />
                      <div
                        className={`absolute inset-0 bg-gradient-to-r ${slide.gradientClass}`}
                      />
                    </>
                  ) : (
                    <>
                      <div
                        className={`absolute inset-0 bg-gradient-to-br ${slide.gradientClass}`}
                      />
                      {/* Subtle crimson radial studio rim light */}
                      <div className="absolute -right-12 top-1/2 -translate-y-1/2 w-[340px] h-[340px] rounded-full bg-[#C10007]/25 blur-3xl pointer-events-none" />
                      <div className="absolute right-6 sm:right-10 top-1/2 -translate-y-1/2 w-[34%] sm:w-[36%] h-[78%] flex items-center justify-center pointer-events-none">
                        <div className="w-full h-full rounded-[10px] bg-white/95 p-3 shadow-2xl border border-white/20 flex items-center justify-center">
                          <img
                            src={slide.image}
                            alt={`${slide.titleLine1} ${slide.titleAccent}`}
                            className="max-w-full max-h-full object-contain drop-shadow-md"
                            loading={idx === 0 ? "eager" : "lazy"}
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {/* Subtle Red Top-Left Brand Accent Bar */}
                  <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#C10007] via-[#E31837] to-transparent" />

                  {/* Crisp Live TECHGEAR Editorial Overlay */}
                  <div className="relative z-10 h-full flex flex-col justify-between p-5 sm:p-7 md:p-8 max-w-[66%] sm:max-w-[62%]">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[#C10007] text-white text-[10px] sm:text-[11px] font-bold tracking-[0.06em] uppercase mb-2.5 sm:mb-3 shadow-sm">
                        <Zap className="w-3 h-3 fill-[#FFD500] text-[#FFD500]" />
                        <span>{slide.eyebrow}</span>
                      </div>

                      <h2 className="text-white font-extrabold text-[20px] sm:text-[28px] md:text-[32px] leading-[1.12] tracking-tight">
                        {slide.titleLine1}
                      </h2>
                      <p className="text-[#FFD500] font-extrabold text-[18px] sm:text-[25px] md:text-[29px] leading-[1.16] tracking-tight mt-0.5">
                        {slide.titleAccent}
                      </p>

                      <p className="hidden sm:block text-white/80 text-[12px] md:text-[13px] leading-[1.5] mt-2.5 max-w-[420px]">
                        {slide.subtitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 mt-3">
                      <span className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-4 rounded-[6px] bg-[#C10007] hover:bg-[#A00006] text-white text-[12px] sm:text-[13px] font-bold shadow-sm transition-colors">
                        {slide.ctaLabel}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>

                      <div className="hidden md:flex items-center gap-3 text-[11px] font-medium text-white/75">
                        <span className="inline-flex items-center gap-1">
                          <Truck className="w-3.5 h-3.5 text-[#FFD500]" />
                          {slide.perks[0]}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#FFD500]" />
                          {slide.perks[1]}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Top-Right Compact TechGear Trust Stamp */}
                  <div className="hidden sm:flex absolute top-4 right-4 z-10 items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-black/55 border border-white/15 backdrop-blur-xs text-[10px] font-bold text-white/90 tracking-wide">
                    <Cpu className="w-3 h-3 text-[#FFD500]" />
                    <span>{slide.badge}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Translucent Circular Side Arrows */}
          <button
            type="button"
            onClick={() => emblaApi?.scrollPrev()}
            aria-label="Banner trước"
            className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-[#C10007] text-white flex items-center justify-center backdrop-blur-[2px] opacity-75 group-hover:opacity-100 transition-all cursor-pointer z-20"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => emblaApi?.scrollNext()}
            aria-label="Banner tiếp theo"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-[#C10007] text-white flex items-center justify-center backdrop-blur-[2px] opacity-75 group-hover:opacity-100 transition-all cursor-pointer z-20"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {/* Bottom Pill Dots */}
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-[2px] z-20">
            {HERO_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => emblaApi?.scrollTo(idx)}
                aria-label={`Chuyển đến banner ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  selectedIndex === idx
                    ? "w-5 bg-[#FFD500]"
                    : "w-1.5 bg-white/55 hover:bg-white"
                }`}
              />
            ))}
          </div>
        </div>

        {/* RIGHT (4 cols): 2 Stacked Cohesive TECHGEAR Sub-Banners (Exact 2:1 Height Match) */}
        <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-2.5">
          {RIGHT_SUB_BANNERS.map((banner) => (
            <Link
              key={banner.id}
              href={banner.href}
              className={`group relative flex items-center justify-between aspect-[2/1] rounded-[8px] overflow-hidden border border-[#2A1417] ${banner.bgClass} px-4 py-3.5 hover:border-[#C10007] transition-all shadow-sm`}
            >
              {/* Left Text Block */}
              <div className="relative z-10 flex flex-col justify-between h-full max-w-[60%]">
                <div>
                  <span className="inline-block px-1.5 py-0.5 rounded-[3px] bg-[#C10007] text-white text-[9px] font-bold tracking-[0.06em] uppercase">
                    {banner.tag}
                  </span>
                  <h3 className="text-white font-bold text-[14px] sm:text-[16px] leading-[1.2] mt-1.5">
                    {banner.title}
                  </h3>
                  <p
                    className={`${banner.accentClass} font-extrabold text-[13px] sm:text-[15px] leading-[1.2] mt-1`}
                  >
                    {banner.highlight}
                  </p>
                </div>

                <div className="flex items-center gap-1 text-[11px] font-semibold text-white/75 group-hover:text-white transition-colors">
                  <span className="truncate">{banner.note}</span>
                  <ArrowRight className="w-3 h-3 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>

              {/* Right Isolated Product Frame */}
              <div className="relative z-10 w-[37%] h-[82%] rounded-[6px] bg-white p-2 flex items-center justify-center shadow-md shrink-0 overflow-hidden">
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="max-w-full max-h-full object-contain group-hover:scale-[1.06] transition-transform duration-300"
                />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
