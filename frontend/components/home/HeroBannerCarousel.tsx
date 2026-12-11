"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";

interface CampaignSlide {
  id: string;
  imageSrc: string;
  mobileImageSrc?: string;
  fallbackImageSrc?: string;
  imageAlt: string;
  link: string;
  bgClass: string;
  fitClass: string;
}

const CAMPAIGN_SLIDES: CampaignSlide[] = [
  {
    id: "iphone-pro-campaign",
    imageSrc: "/image/Iphone.png",
    imageAlt: "Chương trình mở bán iPhone Pro thế hệ mới — Thu cũ đổi mới, tặng phụ kiện chính hãng và bảo hành toàn diện SHIELD+",
    link: "/search?q=iPhone",
    bgClass: "bg-[#EFF0F0]",
    fitClass: "object-contain",
  },
  {
    id: "trade-in-campaign",
    imageSrc: "/image/Trade-in.png",
    imageAlt: "Chương trình Trade-in — Thu cũ đổi mới lên đời trợ giá đến 5 triệu đồng tại TECHGEAR",
    link: "/shop",
    bgClass: "bg-[#F3F4F6]",
    fitClass: "object-cover",
  },
];

export function HeroBannerCarousel() {
  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const totalSlides = CAMPAIGN_SLIDES.length;

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  // Tự động chuyển slide sau mỗi 5.5 giây (tạm dừng khi hover hoặc focus)
  useEffect(() => {
    if (isPaused) return;

    timerRef.current = setInterval(() => {
      nextSlide();
    }, 5500);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, nextSlide]);

  return (
    <div
      className="tg-card relative w-full h-full rounded-xl overflow-hidden select-none group"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      role="region"
      aria-label="Khu vực Banner Chiến dịch Khuyến mãi TECHGEAR"
    >
      {/* Banner Slides Stage */}
      <div className="relative w-full h-[240px] sm:h-[320px] lg:h-[400px] xl:h-[430px] overflow-hidden">
        {CAMPAIGN_SLIDES.map((slide, index) => {
          const isActive = index === currentSlide;

          return (
            <div
              key={slide.id}
              className={`absolute inset-0 w-full h-full transition-opacity duration-500 ease-in-out ${
                isActive ? "opacity-100 z-10" : "opacity-0 pointer-events-none z-0"
              }`}
            >
              <Link
                href={slide.link}
                className={`block w-full h-full relative cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1917] ${slide.bgClass}`}
                tabIndex={isActive ? 0 : -1}
                aria-label={slide.imageAlt}
              >
                {/* Desktop / Default Image */}
                <img
                  src={slide.imageSrc}
                  alt={slide.imageAlt}
                  className={`w-full h-full ${slide.fitClass} mx-auto transition-transform duration-500 ease-out group-hover:scale-[1.008] ${
                    slide.mobileImageSrc ? "hidden sm:block" : "block"
                  }`}
                  loading="eager"
                  onError={(e) => {
                    if (slide.fallbackImageSrc) {
                      e.currentTarget.src = slide.fallbackImageSrc;
                    }
                  }}
                />

                {/* Mobile Optimized Image (nếu có asset riêng) */}
                {slide.mobileImageSrc && (
                  <img
                    src={slide.mobileImageSrc}
                    alt={slide.imageAlt}
                    className="w-full h-full object-contain mx-auto sm:hidden"
                    loading="lazy"
                    onError={(e) => {
                      if (slide.fallbackImageSrc) {
                        e.currentTarget.src = slide.fallbackImageSrc;
                      }
                    }}
                  />
                )}
              </Link>
            </div>
          );
        })}
      </div>

      {/* Prev / Next Arrows (Tinh tế, phong cách e-commerce hiện đại) */}
      {totalSlides > 1 && (
        <>
          <button
            type="button"
            onClick={prevSlide}
            className="tg-press absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-white text-[var(--ink-primary)] ring-1 ring-slate-900/10 shadow-md flex items-center justify-center cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--accent-brand)]"
            aria-label="Xem banner chiến dịch trước"
          >
            <svg className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[var(--ink-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          <button
            type="button"
            onClick={nextSlide}
            className="tg-press absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-white text-[var(--ink-primary)] ring-1 ring-slate-900/10 shadow-md flex items-center justify-center cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--accent-brand)]"
            aria-label="Xem banner chiến dịch tiếp theo"
          >
            <svg className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[var(--ink-primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}

      {/* Slide Indicators (Dots thanh lịch, số chấm tương ứng chính xác số slide thực tế) */}
      {totalSlides > 1 && (
        <div className="absolute bottom-2.5 sm:bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/85 backdrop-blur-sm border border-[#E7E5E4] shadow-xs">
          {CAMPAIGN_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setCurrentSlide(idx)}
              className={`transition-all duration-300 rounded-full cursor-pointer focus:outline-none ${
                idx === currentSlide
                  ? "w-5 sm:w-6 h-1.5 sm:h-2 bg-[var(--accent-brand)]"
                  : "w-1.5 sm:w-2 h-1.5 sm:h-2 bg-slate-300 hover:bg-slate-400"
              }`}
              aria-label={`Chuyển đến banner ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
