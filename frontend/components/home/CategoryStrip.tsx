"use client";

import React from "react";
import Link from "next/link";
import { Flame } from "lucide-react";
import { CategoryDto } from "@/types/catalog";

interface CategoryShortcut {
  id: number;
  label: string;
  href: string;
  img: string;
}

const CATEGORY_THUMB_MAP: Record<
  number,
  { label: string; img: string }
> = {
  1: { label: "Laptop", img: "/img/gvn/cats/cat-laptop-real.jpg" },
  16: { label: "PC", img: "/img/gvn/cats/cat-laptop.png" },
  11: { label: "Màn hình", img: "/img/gvn/cats/cat-monitor-real.jpg" },
  13: { label: "Điện thoại", img: "/img/gvn/cats/cat-phone.png" },
  8: { label: "Bàn phím", img: "/img/gvn/cats/cat-keyboard.jpg" },
  9: { label: "Chuột", img: "/img/gvn/cats/cat-mouse.jpg" },
  10: { label: "Tai nghe", img: "/img/gvn/cats/cat-headset.jpg" },
  14: { label: "Ổ cứng", img: "/img/gvn/cats/cat-icon11.png" },
  15: { label: "RAM RGB", img: "/img/gvn/cats/cat-icon13.png" },
  12: { label: "Phụ kiện", img: "/img/gvn/cats/cat-icon9.png" },
};

const GEARVN_SHORTCUTS: CategoryShortcut[] = [
  { id: 1, label: "Laptop", href: "/category/1", img: "/img/gvn/cats/cat-laptop-real.jpg" },
  { id: 16, label: "PC", href: "/category/16", img: "/img/gvn/cats/cat-laptop.png" },
  { id: 11, label: "Màn hình", href: "/category/11", img: "/img/gvn/cats/cat-monitor-real.jpg" },
  { id: 13, label: "Điện thoại", href: "/category/13", img: "/img/gvn/cats/cat-phone.png" },
  { id: 8, label: "Bàn phím", href: "/category/8", img: "/img/gvn/cats/cat-keyboard.jpg" },
  { id: 9, label: "Chuột", href: "/category/9", img: "/img/gvn/cats/cat-mouse.jpg" },
  { id: 10, label: "Tai nghe", href: "/category/10", img: "/img/gvn/cats/cat-headset.jpg" },
  { id: 12, label: "Phụ kiện", href: "/category/12", img: "/img/gvn/cats/cat-icon9.png" },
  { id: 0, label: "Case PC", href: "/shop?sort=createdAt,desc", img: "/img/gvn/cats/cat-icon7.png" },
  { id: -1, label: "Tản nhiệt", href: "/shop", img: "/img/gvn/cats/cat-icon8.png" },
];

interface CategoryStripProps {
  categories: CategoryDto[];
}

export function CategoryStrip({ categories }: CategoryStripProps) {
  // Keep ordered GearVN hardware thumbnails while honoring active DB category names where appropriate
  const activeMap = new Map(
    (categories || [])
      .filter((c) => c.active !== false)
      .map((c) => [c.id, c])
  );

  const items: CategoryShortcut[] = GEARVN_SHORTCUTS.map((sc) => {
    const dbCat = activeMap.get(sc.id);
    const override = CATEGORY_THUMB_MAP[sc.id];
    if (dbCat && override) {
      return {
        ...sc,
        label: override.label,
      };
    }
    return sc;
  });

  return (
    <section
      aria-label="Danh mục nổi bật"
      className="bg-white border border-[#E5E5E5] rounded-[8px] px-3 py-3"
    >
      <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-11 gap-2">
        {/* First Featured Tile: Balanced TechGear Ưu đãi Hot (matches sibling optical frame) */}
        <Link
          href="/shop?sort=price,asc"
          className="group flex flex-col items-center justify-start gap-1.5 p-1.5 rounded-[6px] hover:bg-[#FEF2F2] transition-colors text-center"
        >
          <span className="w-[56px] h-[56px] flex flex-col items-center justify-center rounded-[8px] bg-gradient-to-br from-[#C10007] to-[#8F0005] text-white shadow-xs group-hover:scale-105 transition-transform">
            <Flame className="w-6 h-6 fill-[#FFD500] text-[#FFD500]" />
            <span className="text-[9px] font-black tracking-wider uppercase leading-none mt-0.5">
              DEAL
            </span>
          </span>
          <span className="text-[12px] font-bold text-[#C10007] leading-tight whitespace-nowrap">
            Ưu đãi Hot
          </span>
        </Link>

        {items.map((cat) => (
          <Link
            key={cat.label}
            href={cat.href}
            className="group flex flex-col items-center justify-start gap-1.5 p-1.5 rounded-[6px] hover:bg-[#F5F5F5] transition-colors text-center"
          >
            <span className="w-[56px] h-[56px] p-1.5 flex items-center justify-center overflow-hidden rounded-[8px] bg-[#FAFAFA] border border-[#F0F0F0] group-hover:border-[#E5E5E5] group-hover:scale-105 transition-all">
              <img
                src={cat.img}
                alt={cat.label}
                className="w-full h-full object-contain"
                loading="lazy"
              />
            </span>
            <span className="text-[12px] font-medium text-[#262626] group-hover:text-[#C10007] leading-tight whitespace-nowrap">
              {cat.label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
