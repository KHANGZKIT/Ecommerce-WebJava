import React from "react";
import Link from "next/link";
import { Home, ChevronRight } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
  isCurrent?: boolean;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumbs({ items, className = "" }: BreadcrumbsProps) {
  if (!items || items.length === 0) return null;

  return (
    <nav
      aria-label="Đường dẫn trang"
      className={`flex items-center text-xs text-[#666666] font-medium py-2.5 overflow-x-auto hide-scrollbar ${className}`}
    >
      <ol className="flex items-center gap-1.5 min-w-max list-none p-0 m-0">
        <li className="flex items-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[#155DFC] hover:text-[#C10007] transition-colors rounded-[4px] px-1 py-0.5"
            title="Trang chủ TECHGEAR"
          >
            <Home className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Trang chủ</span>
          </Link>
        </li>

        {items.map((item, index) => {
          const isLast = index === items.length - 1 || item.isCurrent;

          return (
            <li key={index} className="flex items-center gap-1.5">
              <ChevronRight
                className="w-3.5 h-3.5 text-[#999999] shrink-0"
                aria-hidden="true"
              />
              {isLast || !item.href ? (
                <span
                  className="text-[#1A1A1A] font-semibold truncate max-w-[220px] sm:max-w-[380px]"
                  aria-current={isLast ? "page" : undefined}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="text-[#155DFC] hover:text-[#C10007] transition-colors truncate max-w-[160px] sm:max-w-[240px] rounded-[4px] px-1 py-0.5"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
