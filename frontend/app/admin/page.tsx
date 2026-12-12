"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  DollarSign,
  ShoppingBag,
  Users,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  RefreshCw,
  Cpu,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import { getProductsApi, getCategoriesApi } from "@/lib/api/catalog";
import {
  getAdminUsersApi,
  getAdminStatisticsApi,
  getAdminOrdersApi,
} from "@/lib/api/admin";
import { formatVND, formatDateVI } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { NumberTicker } from "@/components/ui/magic/LuminousEffects";
import { ProductDto, CategoryDto } from "@/types/catalog";
import { UserProfileDto } from "@/types/user";
import { OrderDto, OrderStatisticsDto } from "@/types/order";

const CONFIRMED_ORDER_STATUSES = new Set([
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
]);

function buildRealRevenueSeries(orders: OrderDto[]) {
  const buckets = new Map<string, { label: string; revenue: number; orders: number }>();
  for (const ord of orders) {
    if (!CONFIRMED_ORDER_STATUSES.has(ord.status)) continue;
    const d = new Date(ord.createdAt);
    if (isNaN(d.getTime())) continue;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const label = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getFullYear()).slice(-2)}`;
    const prev = buckets.get(key) || { label, revenue: 0, orders: 0 };
    prev.revenue += Number(ord.totalAmount || 0);
    prev.orders += 1;
    buckets.set(key, prev);
  }
  return Array.from(buckets.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-10)
    .map(([, v]) => v);
}

export default function AdminDashboardPage() {
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [users, setUsers] = useState<UserProfileDto[]>([]);
  const [stats, setStats] = useState<OrderStatisticsDto | null>(null);
  const [allOrders, setAllOrders] = useState<OrderDto[]>([]);
  const [recentOrders, setRecentOrders] = useState<OrderDto[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes, userRes, statsRes, ordersRes] =
        await Promise.allSettled([
          getProductsApi({ size: 1000 }),
          getCategoriesApi(),
          getAdminUsersApi(),
          getAdminStatisticsApi(),
          getAdminOrdersApi({ page: 0, size: 100 }),
        ]);

      if (prodRes.status === "fulfilled") setProducts(prodRes.value.content || []);
      if (catRes.status === "fulfilled") setCategories(catRes.value || []);
      if (userRes.status === "fulfilled") setUsers(userRes.value || []);
      if (statsRes.status === "fulfilled") setStats(statsRes.value);
      if (ordersRes.status === "fulfilled") {
        const list = ordersRes.value.content || [];
        setAllOrders(list);
        setRecentOrders(list.slice(0, 5));
      }
    } catch (e) {
      console.error("Dashboard data load error", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const lowStockProducts = products.filter((p) => p.stockQuantity < 10);
  const totalCustomers = users.filter((u) => u.role === "CUSTOMER").length;
  const confirmedOrdersList = allOrders.filter((o) =>
    CONFIRMED_ORDER_STATUSES.has(o.status)
  );
  const ordersConfirmedRevenue = confirmedOrdersList.reduce(
    (sum, o) => sum + Number(o.totalAmount || 0),
    0
  );
  const totalVerifiedRevenue =
    stats?.totalVerifiedRevenue && stats.totalVerifiedRevenue > 0
      ? stats.totalVerifiedRevenue
      : ordersConfirmedRevenue;
  const totalOrdersProcessed = stats?.totalOrders ?? allOrders.length;

  const revenueTrendData = buildRealRevenueSeries(allOrders);

  const categoryChartData = categories
    .map((c) => {
      const count = products.filter((p) => p.category?.id === c.id).length;
      return {
        name: c.name,
        count,
      };
    })
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
            Bảng Điều Khiển Vận Hành
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
            Tổng quan thời gian thực về doanh thu, đơn hàng, tồn kho thiết bị và khách hàng TechGear.
          </p>
        </div>

        <button
          onClick={fetchData}
          disabled={loading}
          className="tg-press inline-flex items-center gap-2 rounded-[6px] border border-[#D9D9D9] bg-white px-4 py-2 text-xs font-bold text-[#1A1A1A] hover:border-[#C10007] hover:text-[#C10007] transition-colors disabled:opacity-50 cursor-pointer w-fit"
        >
          <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Làm mới dữ liệu</span>
        </button>
      </div>

      {/* 1. KPI SUMMARY CARDS WITH NUMBERTICKER */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--ink-muted)]">
              Tổng Doanh Thu
            </span>
            <div className="flex size-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <DollarSign className="size-4.5" />
            </div>
          </div>
          <div className="mt-3">
            {loading ? (
              <Skeleton className="h-8 w-36" />
            ) : (
              <div className="text-xl xl:text-2xl font-extrabold text-[var(--ink)] tracking-tight tabular-nums whitespace-nowrap">
                <NumberTicker
                  value={totalVerifiedRevenue}
                  formatter={(v) => formatVND(v)}
                />
              </div>
            )}
            <p className="text-xs text-[var(--ink-muted)] mt-1.5 flex items-center gap-1 font-medium">
              <span className="text-emerald-600 font-bold inline-flex items-center">
                <TrendingUp className="size-3 mr-0.5" /> {confirmedOrdersList.length} đơn
              </span>{" "}
              đã xác nhận &amp; giao hàng
            </p>
          </div>
        </Card>

        <Card className="p-5 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--ink-muted)]">
              Đơn Hàng Đã Xử Lý
            </span>
            <div className="flex size-10 items-center justify-center rounded-full bg-[var(--surface-ice)] text-[var(--brand)]">
              <ShoppingBag className="size-4.5" />
            </div>
          </div>
          <div className="mt-3">
            {loading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-extrabold text-[var(--ink)] tracking-tight tabular-nums">
                <NumberTicker value={totalOrdersProcessed} />
              </div>
            )}
            <p className="text-xs text-[var(--ink-muted)] mt-1.5 font-medium">
              <span className="text-[var(--brand)] font-bold">Đơn hàng thực tế</span>{" "}
              trên hệ thống
            </p>
          </div>
        </Card>

        <Card className="p-5 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--ink-muted)]">
              Khách Hàng Kích Hoạt
            </span>
            <div className="flex size-10 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <Users className="size-4.5" />
            </div>
          </div>
          <div className="mt-3">
            {loading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-extrabold text-[var(--ink)] tracking-tight tabular-nums">
                <NumberTicker value={totalCustomers} />
              </div>
            )}
            <p className="text-xs text-[var(--ink-muted)] mt-1.5 font-medium">
              <span className="text-indigo-600 font-bold">Thành viên</span> đã đăng ký
            </p>
          </div>
        </Card>

        <Card className="p-5 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--ink-muted)]">
              Cảnh Báo Tồn Kho
            </span>
            <div className="flex size-10 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <AlertTriangle className="size-4.5" />
            </div>
          </div>
          <div className="mt-3">
            {loading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-extrabold text-[var(--ink)] tracking-tight tabular-nums">
                <NumberTicker value={lowStockProducts.length} />
              </div>
            )}
            <p className="text-xs text-[var(--ink-muted)] mt-1.5 font-medium">
              <span className="text-amber-600 font-bold">Cần bổ sung</span> thiết bị
              dưới 10 chiếc
            </p>
          </div>
        </Card>
      </div>

      {/* 2. CHARTS (Electric Cobalt + Indigo Palette) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-5 sm:p-6">
          <CardHeader className="p-0 pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base sm:text-lg font-bold">
                  Xu Hướng Tăng Trưởng Doanh Thu
                </CardTitle>
                <CardDescription className="text-xs mt-0.5">
                  Thống kê doanh thu thực tế theo ngày từ các đơn hàng đã xác nhận (VNĐ)
                </CardDescription>
              </div>
              <Badge variant="info" className="text-[11px] font-bold rounded-[4px]">
                Dữ liệu thực tế
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0 pt-2">
            <div className="h-[280px] w-full">
              {loading ? (
                <Skeleton className="h-full w-full rounded-[6px]" />
              ) : revenueTrendData.length === 0 ? (
                <div className="h-full w-full rounded-[6px] border border-dashed border-[#D9D9D9] bg-[#FAFAFA] flex flex-col items-center justify-center text-center px-6">
                  <TrendingUp className="size-8 text-[#999999] mb-2" />
                  <p className="text-sm font-bold text-[#1A1A1A]">
                    Chưa có doanh thu đã xác thực
                  </p>
                  <p className="text-xs text-[#666666] mt-1 max-w-sm">
                    Biểu đồ sẽ tự động cập nhật theo thời gian thực ngay khi có đơn hàng được xác nhận thanh toán qua MoMo.
                  </p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={revenueTrendData}
                    margin={{ top: 10, right: 12, left: 4, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="gvnRedGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#C10007" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#C10007" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#E5E5E5"
                    />
                    <XAxis
                      dataKey="label"
                      stroke="#666666"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#666666"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val) =>
                        val >= 1_000_000
                          ? `${(val / 1_000_000).toFixed(0)}Tr`
                          : `${(val / 1_000).toFixed(0)}K`
                      }
                    />
                    <Tooltip
                      formatter={(val: any) => [formatVND(Number(val)), "Doanh thu"]}
                      contentStyle={{
                        backgroundColor: "#0A0A0A",
                        borderRadius: "6px",
                        border: "1px solid rgba(255,255,255,0.12)",
                        color: "#FFFFFF",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#C10007"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#gvnRedGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="p-5 sm:p-6">
          <CardHeader className="p-0 pb-4">
            <CardTitle className="text-base sm:text-lg font-bold">
              Phân Bổ Danh Mục
            </CardTitle>
            <CardDescription className="text-xs mt-0.5">
              Số lượng thiết bị đang kinh doanh
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0 pt-2">
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryChartData}
                  layout="vertical"
                  margin={{ top: 5, right: 14, left: 8, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="#E5E5E5"
                  />
                  <XAxis
                    type="number"
                    fontSize={11}
                    stroke="#666666"
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={118}
                    fontSize={11}
                    stroke="#333333"
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    formatter={(val: any) => [`${val} sản phẩm`, "Số lượng"]}
                    contentStyle={{
                      backgroundColor: "#0A0A0A",
                      borderRadius: "6px",
                      border: "none",
                      color: "#FFFFFF",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" fill="#C10007" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3. RECENT ORDERS & TOP GEAR */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between pb-4 border-b border-[var(--hairline)]">
            <div>
              <CardTitle className="text-base font-bold">Đơn Hàng Gần Đây</CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Các giao dịch thiết bị mới nhất
              </CardDescription>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs font-bold text-[var(--brand)] hover:text-[var(--brand-hover)] flex items-center gap-1"
            >
              <span>Xem tất cả</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="mt-4 divide-y divide-[var(--hairline)]">
            {loading ? (
              <div className="py-4 space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full rounded-xl" />
                ))}
              </div>
            ) : recentOrders.length === 0 ? (
              <div className="py-8 text-center text-xs text-[var(--ink-muted)]">
                Chưa có đơn hàng nào được ghi nhận trong cơ sở dữ liệu.
              </div>
            ) : (
              recentOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--ink)]">
                        #{ord.id}
                      </span>
                      <span className="text-xs text-[var(--ink-muted)]">
                        · Khách #{ord.userId}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--ink-muted)] truncate mt-0.5">
                      {ord.items && ord.items.length > 0
                        ? ord.items[0]?.productName || "Sản phẩm công nghệ"
                        : ord.shippingAddress}
                      {ord.items &&
                        ord.items.length > 1 &&
                        ` (+${ord.items.length - 1} món)`}
                    </p>
                    <span className="text-[10px] text-[var(--ink-faint)]">
                      {formatDateVI(ord.createdAt)}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bold text-xs text-[var(--ink)] tabular-nums">
                      {formatVND(ord.totalAmount)}
                    </div>
                    <Badge
                      variant={
                        ord.status === "DELIVERED"
                          ? "success"
                          : ord.status === "CONFIRMED"
                          ? "info"
                          : ord.status === "SHIPPED"
                          ? "default"
                          : ord.status === "PAYMENT_FAILED"
                          ? "destructive"
                          : "warning"
                      }
                      className="text-[10px] px-2 py-0 mt-1 rounded-full"
                    >
                      {ord.status}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between pb-4 border-b border-[var(--hairline)]">
            <div>
              <CardTitle className="text-base font-bold">
                Thiết Bị Công Nghệ Nổi Bật
              </CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Các sản phẩm tiêu biểu trong danh mục kho
              </CardDescription>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-bold text-[var(--brand)] hover:text-[var(--brand-hover)] flex items-center gap-1"
            >
              <span>Quản lý kho</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="mt-4 divide-y divide-[var(--hairline)]">
            {products.slice(0, 4).map((prod) => (
              <div
                key={prod.id}
                className="py-3.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="size-11 rounded-xl border border-[var(--hairline)] bg-[var(--canvas)] p-1 overflow-hidden shrink-0 flex items-center justify-center">
                    {prod.imageUrl ? (
                      <img
                        src={prod.imageUrl}
                        alt={prod.name}
                        className="size-full object-contain"
                      />
                    ) : (
                      <Cpu className="size-5 text-[var(--ink-faint)]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--ink)] truncate">
                      {prod.name}
                    </p>
                    <p className="text-[11px] font-mono text-[var(--ink-muted)]">
                      SKU: {prod.sku} · {prod.category?.name || "Thiết bị"}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs font-bold text-[var(--brand-ink)] tabular-nums">
                    {formatVND(prod.price)}
                  </div>
                  <span
                    className={`text-[10px] font-semibold ${
                      prod.stockQuantity < 10
                        ? "text-rose-600 font-bold"
                        : "text-[var(--ink-muted)]"
                    }`}
                  >
                    Còn {prod.stockQuantity} chiếc
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
