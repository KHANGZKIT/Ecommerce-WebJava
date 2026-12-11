"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/features/auth/AuthContext";
import { getCartApi } from "@/lib/api/cart";
import { useCompare } from "@/components/catalog/CompareContext";
import { OriginPopover, CartBadgePop } from "@/components/ui/MotionPrimitives";
import {
  ChevronDown,
  Menu,
  Search,
  ShoppingCart,
  User,
  X,
  Headphones,
  MapPin,
  ClipboardList,
  LayoutDashboard,
  Package,
  LogOut,
  ChevronRight,
  Laptop,
  Smartphone,
  Monitor,
  Keyboard,
  Mouse,
  Tablet,
  Watch,
  Cpu,
  Cable,
  AudioLines,
  GitCompareArrows,
} from "lucide-react";

export const TECH_CATEGORIES = [
  { id: 1, name: "Laptop", fullName: "Laptop Gaming & Văn phòng", href: "/category/1", icon: Laptop },
  { id: 16, name: "PC Gaming", fullName: "PC GVN & Máy tính để bàn", href: "/category/16", icon: Cpu },
  { id: 11, name: "Màn hình", fullName: "Màn hình Gaming & Đồ họa", href: "/category/11", icon: Monitor },
  { id: 13, name: "Điện thoại", fullName: "Điện thoại & Flagship", href: "/category/13", icon: Smartphone },
  { id: 8, name: "Bàn phím", fullName: "Bàn phím cơ Gaming", href: "/category/8", icon: Keyboard },
  { id: 9, name: "Chuột", fullName: "Chuột Gaming không dây", href: "/category/9", icon: Mouse },
  { id: 10, name: "Tai nghe", fullName: "Tai nghe & Âm thanh", href: "/category/10", icon: AudioLines },
  { id: 12, name: "Phụ kiện", fullName: "Phụ kiện & Cáp sạc", href: "/category/12", icon: Cable },
];

export function BrandLogo({
  dark = false,
  onRed = false,
}: {
  dark?: boolean;
  onRed?: boolean;
}) {
  const isLightText = dark || onRed;
  return (
    <span className="inline-flex items-center gap-2 group select-none">
      {/* Geometric Angular Gaming Shield Emblem matching GearVN proportion */}
      <svg
        width="34"
        height="30"
        viewBox="0 0 36 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M2 3H34L27.5 14H15.5L13 18.5H24.5L18 30L2 3Z"
          fill={isLightText ? "#FFFFFF" : "#C10007"}
        />
        <path
          d="M19.5 19.5H27.5L23 27.5L19.5 19.5Z"
          fill={onRed ? "#FFD500" : isLightText ? "#C10007" : "#0A0A0A"}
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-[20px] sm:text-[22px] font-black tracking-[-0.04em] uppercase ${
            isLightText ? "text-white" : "text-[#C10007]"
          }`}
        >
          TECHGEAR
        </span>
        <span
          className={`text-[9px] font-bold tracking-[0.22em] uppercase mt-0.5 ${
            isLightText ? "text-white/85" : "text-[#666666]"
          }`}
        >
          TECHGEAR.VN
        </span>
      </span>
    </span>
  );
}

export function Header() {
  const pathname = usePathname();
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const { items: compareItems } = useCompare();

  const displayName = user?.firstName
    ? `${user.firstName}`
    : isAdmin
    ? "Admin"
    : "Tài khoản";

  const [cartCount, setCartCount] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const categoryDropdownRef = useRef<HTMLDivElement>(null);
  const accountDropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const isCurrent = (path: string) => {
    if (path === "/") return pathname === "/";
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  useEffect(() => {
    if (!isAuthenticated) {
      setCartCount(0);
      return;
    }

    let isMounted = true;
    const syncCart = () => {
      getCartApi()
        .then((cart) => {
          if (isMounted && cart?.items) {
            const count = cart.items.reduce((acc, item) => acc + item.quantity, 0);
            setCartCount(count);
          }
        })
        .catch(() => {});
    };

    syncCart();
    window.addEventListener("techgear:cart-updated", syncCart);
    return () => {
      isMounted = false;
      window.removeEventListener("techgear:cart-updated", syncCart);
    };
  }, [isAuthenticated, pathname]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    setCategoryMenuOpen(false);
    setAccountMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setCategoryMenuOpen(false);
        setAccountMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        categoryDropdownRef.current &&
        !categoryDropdownRef.current.contains(e.target as Node)
      ) {
        setCategoryMenuOpen(false);
      }
      if (
        accountDropdownRef.current &&
        !accountDropdownRef.current.contains(e.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    const handleScroll = () => {
      setCategoryMenuOpen(false);
      setAccountMenuOpen(false);
      setIsScrolled(window.scrollY > 120);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  return (
    <header className="w-full sticky top-0 z-50 shadow-[0_2px_10px_rgba(0,0,0,0.08)]">
      {/* =================================================================
          ROW 1: EXACT GEARVN RED MAIN BAR (#C10007, 72px)
         ================================================================= */}
      <div className="w-full bg-[#C10007] text-white">
        <div className="tg-container h-[68px] lg:h-[74px] flex items-center justify-between gap-3 lg:gap-5">
          {/* Left: Mobile Trigger + Logo */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-[6px] bg-[#9F0712] text-white hover:bg-[#7F050E] transition-colors cursor-pointer"
              aria-label="Mở menu danh mục"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link href="/" className="shrink-0">
              <BrandLogo onRed />
            </Link>
          </div>

          {/* Center: Clean White Rounded-[6px] Search Bar matching GearVN */}
          <div className="hidden md:flex flex-1 max-w-[540px]">
            <form
              onSubmit={handleSearch}
              className="relative flex items-center w-full h-[42px] rounded-[6px] bg-white shadow-sm overflow-hidden"
            >
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Bạn cần tìm gì?"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 h-full pl-4 pr-2 bg-transparent text-[13.5px] text-[#1A1A1A] placeholder:text-[#737373] outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="w-8 h-8 flex items-center justify-center text-[#737373] hover:text-[#1A1A1A] cursor-pointer"
                  aria-label="Xóa từ khóa"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                aria-label="Tìm kiếm sản phẩm"
                className="h-full px-3.5 text-[#333333] hover:text-[#C10007] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <Search className="w-[18px] h-[18px] stroke-[2.2]" />
              </button>
            </form>
          </div>

          {/* Right: GearVN Utility Cluster (Hotline, Showroom, Orders, Dark Cart, Dark Login) */}
          <div className="flex items-center gap-2 lg:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
              className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-[6px] bg-[#9F0712] text-white cursor-pointer"
              aria-label="Tìm kiếm"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Hotline */}
            <Link
              href="/shop"
              className="hidden xl:inline-flex items-center gap-2 text-white hover:opacity-90 transition-opacity"
            >
              <Headphones className="w-5 h-5 shrink-0 stroke-[1.9]" />
              <span className="flex flex-col leading-[1.2] text-[12px]">
                <span className="text-white/85 font-medium">Hotline</span>
                <span className="font-bold tracking-tight">1900.1000</span>
              </span>
            </Link>

            {/* Showroom */}
            <Link
              href="/shop"
              className="hidden xl:inline-flex items-center gap-2 text-white hover:opacity-90 transition-opacity"
            >
              <MapPin className="w-5 h-5 shrink-0 stroke-[1.9]" />
              <span className="flex flex-col leading-[1.2] text-[12px]">
                <span className="text-white/85 font-medium">Hệ thống</span>
                <span className="font-bold">Showroom</span>
              </span>
            </Link>

            {/* Tra cứu đơn hàng */}
            <Link
              href="/orders"
              className="hidden lg:inline-flex items-center gap-2 text-white hover:opacity-90 transition-opacity"
            >
              <ClipboardList className="w-5 h-5 shrink-0 stroke-[1.9]" />
              <span className="flex flex-col leading-[1.2] text-[12px]">
                <span className="text-white/85 font-medium">Tra cứu</span>
                <span className="font-bold">đơn hàng</span>
              </span>
            </Link>

            {isAuthenticated && isAdmin && (
              <Link
                href="/admin"
                className="hidden lg:inline-flex items-center gap-1.5 h-[40px] px-3 rounded-[6px] bg-[#9F0712] hover:bg-[#7F050E] text-white text-xs font-bold transition-colors border border-white/15"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Admin</span>
              </Link>
            )}

            {/* GearVN Dark Cart Button (#0A0A0A) */}
            <Link
              href="/cart"
              className="relative inline-flex items-center justify-center w-[42px] h-[40px] rounded-[6px] bg-[#0A0A0A] hover:bg-[#222222] text-white transition-colors tg-press shrink-0"
              aria-label="Giỏ hàng"
              title="Giỏ hàng"
            >
              <ShoppingCart className="w-[18px] h-[18px]" />
              <CartBadgePop count={cartCount} />
            </Link>

            {/* GearVN Dark Login / Account Button (#0A0A0A) */}
            {isAuthenticated ? (
              <div className="relative" ref={accountDropdownRef}>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen(!accountMenuOpen)}
                  className="inline-flex items-center gap-2 h-[40px] px-3.5 rounded-[6px] bg-[#0A0A0A] hover:bg-[#222222] text-white transition-colors cursor-pointer"
                >
                  <User className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline text-[13px] font-semibold max-w-[92px] truncate">
                    {displayName}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-white/75 transition-transform ${
                      accountMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <OriginPopover
                  open={accountMenuOpen}
                  origin="top-right"
                  className="absolute right-0 top-full mt-2 w-56 bg-white border border-[#E5E5E5] rounded-[8px] tg-popover-shadow py-1.5 z-50 text-[#1A1A1A]"
                >
                  <div className="px-4 py-2.5 border-b border-[#E5E5E5] bg-[#F5F5F5]">
                    <p className="text-[11px] text-[#666666]">Tài khoản thành viên</p>
                    <p className="text-xs font-bold text-[#1A1A1A] truncate mt-0.5">
                      {user?.firstName
                        ? `${user.firstName} ${user.lastName || ""}`.trim()
                        : displayName}
                    </p>
                  </div>
                  <div className="py-1">
                    <Link
                      href="/orders"
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#1A1A1A] hover:bg-[#FEF2F2] hover:text-[#C10007] transition-colors"
                    >
                      <Package className="w-4 h-4 text-[#666666]" />
                      Đơn hàng của tôi
                    </Link>
                    <Link
                      href="/profile"
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#1A1A1A] hover:bg-[#FEF2F2] hover:text-[#C10007] transition-colors"
                    >
                      <User className="w-4 h-4 text-[#666666]" />
                      Hồ sơ cá nhân
                    </Link>
                    <Link
                      href="/compare"
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#1A1A1A] hover:bg-[#FEF2F2] hover:text-[#C10007] transition-colors"
                    >
                      <GitCompareArrows className="w-4 h-4 text-[#666666]" />
                      So sánh cấu hình ({compareItems.length})
                    </Link>
                    {isAdmin && (
                      <Link
                        href="/admin"
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-[#C10007] hover:bg-[#FEF2F2] transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4" />
                        Quản trị hệ thống
                      </Link>
                    )}
                  </div>
                  <div className="border-t border-[#E5E5E5] pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Đăng xuất
                    </button>
                  </div>
                </OriginPopover>
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-2 h-[40px] px-3.5 sm:px-4 rounded-[6px] bg-[#0A0A0A] hover:bg-[#222222] text-white text-[13px] font-semibold transition-colors shrink-0"
              >
                <User className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Đăng nhập</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* =================================================================
          ROW 2: SMART COLLAPSING WHITE SUB-NAV BAR (hides on scroll > 120px)
         ================================================================= */}
      <div
        className={`hidden md:block w-full bg-white transition-all duration-200 ease-out ${
          isScrolled
            ? "max-h-0 opacity-0 pointer-events-none overflow-hidden border-b-0"
            : "max-h-[44px] opacity-100 overflow-visible border-b border-[#E5E5E5]"
        }`}
      >
        <div className="tg-container h-[42px] flex items-center gap-5">
          {/* Left Red DANH MỤC Trigger */}
          <div
            className="relative shrink-0 pr-5 border-r border-[#E5E5E5]"
            ref={categoryDropdownRef}
          >
            <button
              type="button"
              onClick={() => setCategoryMenuOpen(!categoryMenuOpen)}
              className="inline-flex items-center gap-2 text-[12.5px] font-extrabold uppercase tracking-wide text-[#C10007] hover:text-[#9F0712] cursor-pointer py-1"
            >
              <Menu className="w-4 h-4 stroke-[2.5]" />
              <span>DANH MỤC</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  categoryMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <OriginPopover
              open={categoryMenuOpen}
              origin="top-left"
              className="absolute left-0 top-full mt-2 w-[270px] bg-white border border-[#E5E5E5] rounded-[8px] tg-popover-shadow py-1.5 z-50"
            >
              <div className="py-0.5">
                {TECH_CATEGORIES.map((cat) => {
                  const IconComp = cat.icon;
                  return (
                    <Link
                      key={cat.id}
                      href={cat.href}
                      className={`flex items-center justify-between px-3.5 py-2 text-[13px] transition-colors ${
                        isCurrent(cat.href)
                          ? "bg-[#FEF2F2] font-bold text-[#C10007]"
                          : "text-[#1A1A1A] hover:bg-[#FEF2F2] hover:text-[#C10007]"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 min-w-0">
                        <IconComp className="w-4 h-4 text-[#666666] shrink-0" />
                        <span className="truncate">{cat.fullName}</span>
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-[#999999] shrink-0" />
                    </Link>
                  );
                })}
              </div>
              <div className="border-t border-[#E5E5E5] mt-1 pt-1 px-2">
                <Link
                  href="/shop"
                  className="flex items-center justify-between px-2.5 py-2 text-xs font-bold text-[#155DFC] hover:bg-[#EFF6FF] rounded-[4px] transition-colors"
                >
                  <span>Xem tất cả sản phẩm</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </OriginPopover>
          </div>

          {/* Horizontal Uppercase Sub-Nav Links matching GearVN (zero clipping at 1280/1440px) */}
          <nav
            aria-label="Điều hướng nhanh"
            className="flex-1 flex items-center gap-5 lg:gap-6 overflow-x-auto hide-scrollbar"
          >
            {[
              { label: "KHUYẾN MÃI HOT", href: "/shop?sort=price,asc" },
              { label: "PC GAMING", href: "/category/16" },
              { label: "LAPTOP GAMING", href: "/category/1" },
              { label: "MÀN HÌNH", href: "/category/11" },
              { label: "BÀN PHÍM & CHUỘT", href: "/category/8" },
              { label: "ĐIỆN THOẠI", href: "/category/13" },
              { label: "TAI NGHE", href: "/category/10" },
              { label: "SO SÁNH", href: "/compare", badge: compareItems.length },
              { label: "TẤT CẢ SẢN PHẨM", href: "/shop" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.01em] whitespace-nowrap py-2 transition-colors ${
                  isCurrent(item.href.split("?")[0]) && item.href !== "/shop?sort=price,asc"
                    ? "text-[#C10007]"
                    : "text-[#1A1A1A] hover:text-[#C10007]"
                }`}
              >
                <span>{item.label}</span>
                {item.badge ? (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-[4px] bg-[#C10007] text-white text-[10px] font-bold tabular-nums">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* Mobile Search Bar */}
      {mobileSearchOpen && (
        <div className="md:hidden px-3 py-2.5 bg-[#9F0712] border-t border-white/10">
          <form
            onSubmit={handleSearch}
            className="flex items-center rounded-[6px] bg-white overflow-hidden"
          >
            <input
              type="text"
              placeholder="Bạn cần tìm gì?"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
              className="flex-1 h-10 px-3.5 text-sm text-[#1A1A1A] outline-none"
            />
            <button
              type="submit"
              className="h-10 px-4 bg-[#0A0A0A] text-white text-xs font-bold cursor-pointer"
            >
              Tìm
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/55"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-4/5 max-w-sm bg-white h-full flex flex-col z-10 shadow-2xl">
            <div className="px-4 h-16 bg-[#C10007] text-white flex items-center justify-between">
              <Link href="/" onClick={() => setMobileMenuOpen(false)}>
                <BrandLogo onRed />
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="w-9 h-9 flex items-center justify-center rounded-[6px] bg-[#9F0712] text-white cursor-pointer"
                aria-label="Đóng menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              <div className="space-y-1">
                {[
                  { label: "Trang chủ", href: "/" },
                  { label: "Tất cả khuyến mãi", href: "/shop?sort=price,asc" },
                  { label: "Tất cả sản phẩm", href: "/shop" },
                  { label: "So sánh cấu hình", href: "/compare" },
                  { label: "Tra cứu đơn hàng", href: "/orders" },
                ].map((nav) => (
                  <Link
                    key={nav.href}
                    href={nav.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block px-3 py-2.5 rounded-[6px] text-sm font-semibold ${
                      isCurrent(nav.href)
                        ? "bg-[#FEF2F2] text-[#C10007]"
                        : "text-[#1A1A1A] hover:bg-[#F5F5F5]"
                    }`}
                  >
                    {nav.label}
                  </Link>
                ))}
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase text-[#666666] px-2 mb-2">
                  Danh mục sản phẩm
                </p>
                <div className="divide-y divide-[#E5E5E5] border border-[#E5E5E5] rounded-[8px] overflow-hidden">
                  {TECH_CATEGORIES.map((cat) => {
                    const IconComp = cat.icon;
                    return (
                      <Link
                        key={cat.id}
                        href={cat.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between px-3.5 py-2.5 text-xs font-medium text-[#1A1A1A] hover:bg-[#FEF2F2] hover:text-[#C10007]"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <IconComp className="w-4 h-4 text-[#C10007]" />
                          <span>{cat.fullName}</span>
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#999999]" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#E5E5E5] bg-[#F5F5F5]">
              {isAuthenticated ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/orders"
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-center py-2.5 text-xs font-bold bg-white border border-[#E5E5E5] rounded-[6px] text-[#1A1A1A]"
                    >
                      Đơn hàng
                    </Link>
                    <Link
                      href="/profile"
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-center py-2.5 text-xs font-bold bg-white border border-[#E5E5E5] rounded-[6px] text-[#1A1A1A]"
                    >
                      Tài khoản
                    </Link>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="w-full py-2.5 text-xs font-bold text-[#DC2626] border border-[#FECACA] bg-[#FEF2F2] rounded-[6px] cursor-pointer"
                  >
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center py-2.5 text-xs font-bold bg-[#0A0A0A] text-white rounded-[6px]"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center py-2.5 text-xs font-bold bg-[#C10007] text-white rounded-[6px]"
                  >
                    Đăng ký
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
