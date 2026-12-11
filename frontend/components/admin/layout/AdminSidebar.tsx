"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Box,
  Layers,
  ShoppingBag,
  CreditCard,
  Users,
  TicketPercent,
  Store,
  ChevronLeft,
  ChevronRight,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "@/features/auth/AuthContext";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: "Tổng quan",
    items: [
      {
        title: "Dashboard",
        href: "/admin",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "Quản lý thiết bị",
    items: [
      {
        title: "Sản phẩm & Cấu hình",
        href: "/admin/products",
        icon: Box,
      },
      {
        title: "Danh mục thiết bị",
        href: "/admin/categories",
        icon: Layers,
      },
    ],
  },
  {
    title: "Bán hàng & Giao dịch",
    items: [
      {
        title: "Đơn đặt hàng",
        href: "/admin/orders",
        icon: ShoppingBag,
      },
      {
        title: "Thanh toán & Giao dịch",
        href: "/admin/payments",
        icon: CreditCard,
      },
    ],
  },
  {
    title: "Khách hàng & Tiếp thị",
    items: [
      {
        title: "Người dùng & Phân quyền",
        href: "/admin/users",
        icon: Users,
      },
      {
        title: "Vouchers & Khuyến mãi",
        href: "/admin/vouchers",
        icon: TicketPercent,
        badge: "Mới",
      },
    ],
  },
];

interface AdminSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function AdminSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs md:hidden"
        />
      )}

      {/* Architectural Obsidian Sidebar */}
      <aside
        className={cn(
          "fixed top-0 bottom-0 left-0 z-50 flex flex-col border-r border-white/10 bg-[#0A0A0A] text-[#E5E5E5] transition-all duration-300 ease-in-out md:static",
          collapsed ? "w-[74px]" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        )}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-white/8 shrink-0">
          <Link
            href="/admin"
            className="flex items-center gap-2.5 overflow-hidden select-none"
          >
            <span className="relative flex size-8 shrink-0 items-center justify-center rounded-[6px] bg-[#C10007] text-white font-display text-xs font-black tracking-tighter">
              TG
            </span>
            {!collapsed && (
              <div className="flex flex-col truncate leading-tight">
                <span className="font-display text-base font-extrabold tracking-tight text-white">
                  TechGear
                </span>
                <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">
                  ADMIN CONSOLE
                </span>
              </div>
            )}
          </Link>

          <button
            onClick={onToggleCollapse}
            className="hidden md:flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            title={collapsed ? "Mở rộng thanh điều hướng" : "Thu gọn thanh điều hướng"}
          >
            {collapsed ? (
              <ChevronRight className="size-4" />
            ) : (
              <ChevronLeft className="size-4" />
            )}
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          {NAV_SECTIONS.map((section) => (
            <div key={section.title} className="space-y-1">
              {!collapsed && (
                <div className="px-3 mb-2 text-[10px] font-bold tracking-wider text-slate-400/80 uppercase">
                  {section.title}
                </div>
              )}
              {section.items.map((item) => {
                const isActive =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      if (onCloseMobile) onCloseMobile();
                    }}
                    className={cn(
                      "flex items-center gap-2.5 rounded-[6px] px-3 py-2.5 text-xs font-semibold transition-colors group relative",
                      isActive
                        ? "bg-[#C10007] text-white"
                        : "text-[#D4D4D4] hover:bg-white/8 hover:text-white",
                      collapsed && "justify-center px-0 py-2.5"
                    )}
                    title={collapsed ? item.title : undefined}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        isActive
                          ? "text-white"
                          : "text-[#A3A3A3] group-hover:text-[#FFD500]"
                      )}
                    />
                    {!collapsed && (
                      <span className="flex-1 truncate">{item.title}</span>
                    )}
                    {!collapsed && item.badge && (
                      <span
                        className={cn(
                          "ml-auto text-[10px] font-bold px-2 py-0.5 rounded-[4px]",
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-[#C10007]/30 text-[#FFD500]"
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        {/* Storefront Link & Admin Profile Footer */}
        <div className="border-t border-white/10 p-3 space-y-2.5 shrink-0 bg-[#0A0A0A]">
          <Link
            href="/"
            target="_blank"
            className={cn(
              "flex items-center gap-2.5 rounded-[6px] px-3 py-2 text-xs font-semibold text-white hover:bg-[#C10007] transition-colors border border-white/12",
              collapsed && "justify-center px-0"
            )}
            title="Mở cửa hàng TechGear"
          >
            <Store className="size-4 shrink-0 text-[#FFD500]" />
            {!collapsed && (
              <>
                <span className="flex-1 truncate">Xem Cửa Hàng</span>
                <ExternalLink className="size-3 shrink-0 opacity-60" />
              </>
            )}
          </Link>

          <div
            className={cn(
              "flex items-center gap-2.5 rounded-xl p-2 bg-white/5 border border-white/8",
              collapsed && "justify-center p-1.5"
            )}
          >
            <Avatar className="size-8 shrink-0">
              <AvatarFallback className="bg-[var(--brand)] text-white text-xs font-bold">
                {user?.firstName ? user.firstName[0].toUpperCase() : "AD"}
              </AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold truncate text-white">
                  {user?.firstName
                    ? `${user.firstName} ${user.lastName || ""}`
                    : "Quản Trị Viên"}
                </p>
                <p className="text-[10px] text-slate-400 truncate">
                  {user?.email || "admin@techgear.com"}
                </p>
              </div>
            )}
            {!collapsed && (
              <button
                onClick={() => logout()}
                className="text-slate-400 hover:text-rose-400 p-1.5 rounded-lg hover:bg-white/8 transition-colors cursor-pointer"
                title="Đăng xuất"
              >
                <LogOut className="size-3.5" />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
