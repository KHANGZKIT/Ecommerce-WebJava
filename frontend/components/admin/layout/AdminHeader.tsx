"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  Search,
  Bell,
  Store,
  LogOut,
  Shield,
  ChevronRight,
  Package,
  Layers,
  ShoppingBag,
  CreditCard,
  Users,
  TicketPercent,
  CheckCircle2,
  AlertTriangle,
  X,
} from "lucide-react";
import { useAuth } from "@/features/auth/AuthContext";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface AdminHeaderProps {
  onToggleMobile: () => void;
}

const ROUTE_LABELS: Record<string, string> = {
  "/admin": "Tổng quan Dashboard",
  "/admin/products": "Quản lý Sản phẩm & Cấu hình",
  "/admin/categories": "Quản lý Danh mục",
  "/admin/orders": "Quản lý Đơn đặt hàng",
  "/admin/payments": "Quản lý Giao dịch & Thanh toán",
  "/admin/users": "Quản lý Người dùng & Phân quyền",
  "/admin/vouchers": "Khuyến mãi & Vouchers",
};

const COMMAND_NAV_ITEMS = [
  { title: "Tổng quan Dashboard", href: "/admin", icon: Shield, group: "Điều hướng" },
  { title: "Sản phẩm & Cấu hình phần cứng", href: "/admin/products", icon: Package, group: "Quản lý" },
  { title: "Danh mục thiết bị", href: "/admin/categories", icon: Layers, group: "Quản lý" },
  { title: "Đơn đặt hàng thiết bị", href: "/admin/orders", icon: ShoppingBag, group: "Giao dịch" },
  { title: "Thanh toán & Giao dịch", href: "/admin/payments", icon: CreditCard, group: "Giao dịch" },
  { title: "Người dùng & Khách hàng", href: "/admin/users", icon: Users, group: "Tài khoản" },
  { title: "Khuyến mãi & Vouchers", href: "/admin/vouchers", icon: TicketPercent, group: "Tiếp thị" },
  { title: "Cửa hàng TechGear (Storefront)", href: "/", icon: Store, group: "Cửa hàng" },
];

const RECENT_ALERTS = [
  {
    id: "alt-1",
    type: "warning",
    title: "Cảnh báo tồn kho thấp",
    desc: "Một số dòng thiết bị flagship dưới ngưỡng tồn kho an toàn.",
    time: "10 phút trước",
  },
  {
    id: "alt-2",
    type: "info",
    title: "Hệ thống đơn hàng trực tuyến",
    desc: "Microservices đồng bộ đơn hàng và thanh toán MoMo ổn định.",
    time: "25 phút trước",
  },
  {
    id: "alt-3",
    type: "success",
    title: "Thanh toán MoMo hoàn tất",
    desc: "Các giao dịch mới đã được ghi nhận và đối soát thành công.",
    time: "1 giờ trước",
  },
];

export function AdminHeader({ onToggleMobile }: AdminHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [alerts, setAlerts] = useState(RECENT_ALERTS);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const filteredCommands = COMMAND_NAV_ITEMS.filter((item) =>
    item.title.toLowerCase().includes(commandQuery.toLowerCase())
  );

  const handleSelectCommand = (href: string) => {
    setCommandOpen(false);
    setCommandQuery("");
    if (href === "/" || href.startsWith("/shop")) {
      window.open(href, "_blank");
    } else {
      router.push(href);
    }
  };

  const currentLabel = ROUTE_LABELS[pathname] || "Khu vực Quản trị";

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-[var(--hairline)] bg-[var(--surface)]/95 px-4 md:px-6 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleMobile}
            className="flex md:hidden size-9 items-center justify-center rounded-[6px] border border-[#E5E5E5] text-[#666666] hover:bg-[#F5F5F5] hover:text-[#1A1A1A] transition-colors cursor-pointer"
            aria-label="Mở menu"
          >
            <Menu className="size-4" />
          </button>

          <nav className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
            <Link
              href="/admin"
              className="hover:text-[var(--brand)] transition-colors font-semibold"
            >
              Admin
            </Link>
            <ChevronRight className="size-3.5 text-[var(--ink-faint)] shrink-0" />
            <span className="font-bold text-[var(--ink)] truncate max-w-[160px] sm:max-w-none">
              {currentLabel}
            </span>
          </nav>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            onClick={() => setCommandOpen(true)}
            className="flex items-center gap-2 rounded-[6px] border border-[#D9D9D9] bg-[#F5F5F5] px-3 py-2 text-xs text-[#666666] hover:border-[#C10007] hover:text-[#1A1A1A] transition-colors w-36 sm:w-56 lg:w-64 cursor-pointer"
          >
            <Search className="size-3.5 shrink-0 text-[var(--ink-faint)]" />
            <span className="flex-1 text-left truncate">Tìm kiếm nhanh...</span>
            <kbd className="pointer-events-none hidden sm:inline-flex h-5 select-none items-center gap-0.5 rounded-md border border-[var(--hairline)] bg-white px-1.5 font-mono text-[10px] font-semibold text-[var(--ink-faint)]">
              ⌘K
            </kbd>
          </button>

          <Popover>
            <PopoverTrigger asChild>
              <button
                className="relative size-9 flex items-center justify-center rounded-[6px] border border-[#D9D9D9] bg-white text-[#666666] hover:border-[#C10007] hover:text-[#C10007] transition-colors cursor-pointer"
                title="Thông báo hệ thống"
              >
                <Bell className="size-4" />
                {alerts.length > 0 && (
                  <span className="absolute top-2 right-2 size-2 rounded-full bg-[var(--brand)] ring-2 ring-white" />
                )}
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0 rounded-[8px] shadow-xl">
              <div className="flex items-center justify-between border-b border-[var(--hairline)] px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[var(--ink)]">
                    Thông báo hệ thống
                  </span>
                  <Badge variant="info" className="text-[10px] px-2 py-0 h-4 rounded-full">
                    {alerts.length} mới
                  </Badge>
                </div>
                {alerts.length > 0 && (
                  <button
                    onClick={() => setAlerts([])}
                    className="text-[11px] font-semibold text-[var(--brand)] hover:underline cursor-pointer"
                  >
                    Đã đọc
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-[var(--hairline)]">
                {alerts.length === 0 ? (
                  <div className="py-8 text-center text-xs text-[var(--ink-muted)]">
                    Không có thông báo mới nào
                  </div>
                ) : (
                  alerts.map((alt) => (
                    <div
                      key={alt.id}
                      className="p-3.5 hover:bg-[var(--canvas)] transition-colors"
                    >
                      <div className="flex items-start gap-2.5">
                        {alt.type === "warning" && (
                          <AlertTriangle className="size-4 text-amber-500 shrink-0 mt-0.5" />
                        )}
                        {alt.type === "info" && (
                          <ShoppingBag className="size-4 text-[var(--brand)] shrink-0 mt-0.5" />
                        )}
                        {alt.type === "success" && (
                          <CheckCircle2 className="size-4 text-emerald-500 shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-[var(--ink)]">
                            {alt.title}
                          </p>
                          <p className="text-[11px] text-[var(--ink-muted)] mt-0.5 leading-snug">
                            {alt.desc}
                          </p>
                          <span className="text-[10px] text-[var(--ink-faint)] mt-1 block">
                            {alt.time}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </PopoverContent>
          </Popover>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 rounded-full p-0.5 outline-hidden hover:ring-2 hover:ring-[var(--brand)]/30 transition-all cursor-pointer">
                <Avatar className="size-9">
                  <AvatarFallback className="bg-[var(--brand)] text-white text-xs font-bold">
                    {user?.firstName ? user.firstName[0].toUpperCase() : "A"}
                  </AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-[8px]">
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-xs font-bold leading-none text-[var(--ink)]">
                    {user?.firstName
                      ? `${user.firstName} ${user.lastName || ""}`
                      : "Quản Trị Viên"}
                  </p>
                  <p className="text-[11px] leading-none text-[var(--ink-muted)]">
                    {user?.email || "admin@techgear.com"}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/admin" className="cursor-pointer">
                  <Shield className="size-4 mr-2 text-[var(--brand)]" />
                  <span>Tổng quan hệ thống</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/" target="_blank" className="cursor-pointer">
                  <Store className="size-4 mr-2" />
                  <span>Về trang Cửa hàng</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => logout()}
                variant="destructive"
                className="cursor-pointer"
              >
                <LogOut className="size-4 mr-2" />
                <span>Đăng xuất</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <Dialog open={commandOpen} onOpenChange={setCommandOpen}>
        <DialogContent className="p-0 max-w-lg overflow-hidden rounded-[8px] border border-[#E5E5E5] shadow-2xl">
          <div className="flex items-center border-b border-[var(--hairline)] px-4 py-3">
            <Search className="size-4 text-[var(--ink-faint)] mr-2.5 shrink-0" />
            <input
              type="text"
              placeholder="Nhập tên trang hoặc chức năng quản trị..."
              value={commandQuery}
              onChange={(e) => setCommandQuery(e.target.value)}
              className="flex-1 bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none"
              autoFocus
            />
            {commandQuery && (
              <button
                onClick={() => setCommandQuery("")}
                className="text-[var(--ink-faint)] hover:text-[var(--ink)] p-0.5 cursor-pointer"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto p-2 space-y-1">
            {filteredCommands.length === 0 ? (
              <div className="py-6 text-center text-xs text-[var(--ink-muted)]">
                Không tìm thấy kết quả phù hợp cho &ldquo;{commandQuery}&rdquo;
              </div>
            ) : (
              filteredCommands.map((cmd) => {
                const Icon = cmd.icon;
                return (
                  <button
                    key={cmd.href}
                    onClick={() => handleSelectCommand(cmd.href)}
                    className="flex w-full items-center justify-between rounded-[6px] px-3 py-2.5 text-xs font-semibold text-[#1A1A1A] hover:bg-[#FEF2F2] hover:text-[#C10007] transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="size-4 text-[var(--brand)] shrink-0" />
                      <span>{cmd.title}</span>
                    </div>
                    <span className="text-[10px] font-semibold text-[var(--ink-faint)] uppercase">
                      {cmd.group}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
