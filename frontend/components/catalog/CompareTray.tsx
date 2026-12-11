"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, ArrowRight, GitCompareArrows } from "lucide-react";
import { useCompare } from "./CompareContext";

export function CompareTray() {
  const pathname = usePathname();
  const { items, removeItem, clearAll } = useCompare();

  if (items.length === 0 || pathname === "/compare") return null;

  const idsParam = items.map((i) => i.id).join(",");

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-[820px] bg-[#0A0A0A] border border-white/15 rounded-[8px] shadow-[0_16px_40px_rgba(0,0,0,0.45)] px-3.5 py-2.5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar min-w-0">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFD500] shrink-0 hidden sm:inline-flex mr-1">
          <GitCompareArrows className="w-4 h-4" />
          So sánh ({items.length}/3)
        </span>
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-2 bg-white/10 border border-white/12 rounded-[6px] pl-1.5 pr-2.5 py-1 shrink-0 max-w-[190px]"
          >
            <div className="w-7 h-7 bg-white rounded-[4px] flex items-center justify-center overflow-hidden shrink-0">
              {item.imageUrl ? (
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-full h-full object-contain p-0.5"
                />
              ) : (
                <span className="font-mono text-[9px] text-[#666666]">TG</span>
              )}
            </div>
            <span className="text-xs font-medium text-white truncate">
              {item.name}
            </span>
            <button
              type="button"
              onClick={() => removeItem(item.id)}
              className="text-white/60 hover:text-white transition-colors cursor-pointer shrink-0"
              aria-label={`Bỏ ${item.name} khỏi so sánh`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={clearAll}
          className="text-xs font-semibold text-white/70 hover:text-white px-2 py-1.5 cursor-pointer"
        >
          Xóa
        </button>
        <Link
          href={`/compare?ids=${idsParam}`}
          className="tg-press inline-flex items-center gap-1.5 h-9 px-4 bg-[#C10007] hover:bg-[#9F0712] text-white text-xs font-bold rounded-[6px] whitespace-nowrap"
        >
          <span>So sánh ({items.length})</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
