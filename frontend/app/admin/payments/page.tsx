"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  Search,
  RotateCcw,
  RefreshCw,
  CreditCard,
  AlertTriangle,
} from "lucide-react";
import { formatVND, formatDateVI } from "@/lib/utils";
import {
  getAdminPaymentsApi,
  getAdminPaymentStatsApi,
  refundAdminPaymentApi,
  PaymentStatisticsDto,
} from "@/lib/api/admin";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PaymentResponse, PaymentStatus } from "@/types/payment";

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  MOMO: "Ví MoMo",
  CREDIT_CARD: "Thẻ tín dụng",
  DEBIT_CARD: "Thẻ ghi nợ",
  UPI: "VNPAY QR",
  NET_BANKING: "Internet Banking",
  WALLET: "Ví điện tử",
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentResponse[]>([]);
  const [stats, setStats] = useState<PaymentStatisticsDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Refund Modal State
  const [refundDialogOpen, setRefundDialogOpen] = useState(false);
  const [paymentToRefund, setPaymentToRefund] = useState<PaymentResponse | null>(null);
  const [refundReason, setRefundReason] = useState("");
  const [isRefunding, setIsRefunding] = useState(false);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [listRes, statsRes] = await Promise.all([
        getAdminPaymentsApi(),
        getAdminPaymentStatsApi().catch(() => null),
      ]);
      setPayments(Array.isArray(listRes) ? listRes : []);
      setStats(statsRes);
    } catch (err: any) {
      const msg = err?.message || "Không thể kết nối đến payment-service.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const handleProcessRefund = async () => {
    if (!paymentToRefund) return;
    setIsRefunding(true);
    try {
      await refundAdminPaymentApi({
        paymentId: paymentToRefund.id,
        reason: refundReason.trim() || "Hoàn tiền theo yêu cầu khách hàng",
      });
      toast.success(
        `Đã hoàn tiền ${formatVND(paymentToRefund.amount)} cho đơn #${paymentToRefund.orderId}!`
      );
      setRefundDialogOpen(false);
      setPaymentToRefund(null);
      setRefundReason("");
      await loadPayments();
    } catch (err: any) {
      toast.error("Hoàn tiền thất bại: " + (err?.message || "Lỗi máy chủ"));
    } finally {
      setIsRefunding(false);
    }
  };

  // Real-data KPI calculations from payment_db
  const totalSuccessAmount = useMemo(() => {
    return payments
      .filter((p) => p.status === "SUCCESS")
      .reduce((acc, p) => acc + Number(p.amount || 0), 0);
  }, [payments]);

  const totalRefundedAmount = useMemo(() => {
    return payments
      .filter((p) => p.status === "REFUNDED")
      .reduce((acc, p) => acc + Number(p.amount || 0), 0);
  }, [payments]);

  const refundedCount = useMemo(
    () => payments.filter((p) => p.status === "REFUNDED").length,
    [payments]
  );

  const successCount = useMemo(
    () => payments.filter((p) => p.status === "SUCCESS").length,
    [payments]
  );

  const successRate =
    payments.length > 0 ? Math.round((successCount / payments.length) * 1000) / 10 : 0;

  const filteredPayments = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return payments.filter((p) => {
      const matchSearch =
        !q ||
        (p.transactionId && p.transactionId.toLowerCase().includes(q)) ||
        p.orderId.toString().includes(q) ||
        (p.message && p.message.toLowerCase().includes(q));
      const matchStatus = statusFilter === "ALL" || p.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [payments, searchTerm, statusFilter]);

  const getStatusBadge = (status: PaymentStatus) => {
    switch (status) {
      case "SUCCESS":
        return <Badge variant="success">Thành công</Badge>;
      case "PENDING":
        return <Badge variant="warning">Chờ thanh toán</Badge>;
      case "FAILED":
        return <Badge variant="destructive">Thất bại</Badge>;
      case "REFUNDED":
        return <Badge variant="outline">Đã hoàn tiền</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const totalPages = Math.ceil(filteredPayments.length / pageSize) || 1;
  const paginatedPayments = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredPayments.slice(start, start + pageSize);
  }, [filteredPayments, currentPage, pageSize]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            Giao Dịch & Cổng Thanh Toán
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Dữ liệu giao dịch thực tế từ PostgreSQL payment_db — đối soát cổng MoMo và xử lý hoàn tiền.
          </p>
        </div>
      </div>

      {/* Real-Data KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card className="p-3.5 border border-border shadow-xs">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Tổng Tiền Đã Thanh Toán
          </span>
          <div className="text-xl font-bold text-foreground mt-1 tabular-nums">
            {loading ? "..." : formatVND(totalSuccessAmount)}
          </div>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
            {successCount}/{payments.length} giao dịch thành công ({successRate}%)
            {stats ? ` · ${stats.verifiedSuccessCount} xác thực MoMo` : ""}
          </p>
        </Card>

        <Card className="p-3.5 shadow-xs">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Tiền Đã Hoàn Trả (Refund)
          </span>
          <div className="text-xl font-bold text-rose-600 dark:text-rose-500 mt-1 tabular-nums">
            {loading ? "..." : formatVND(totalRefundedAmount)}
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            {refundedCount} giao dịch đã hoàn tiền trong hệ thống
          </p>
        </Card>

        <Card className="p-3.5 shadow-xs">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Cổng Thanh Toán Đang Kích Hoạt
          </span>
          <div className="text-xl font-bold text-blue-600 dark:text-blue-400 mt-1">
            MoMo Sandbox v3
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Xác thực chữ ký HMAC-SHA256 & IPN Webhook tự động
          </p>
        </Card>
      </div>

      {/* Main Table Card with Integrated Toolbar */}
      <Card className="p-0 overflow-hidden shadow-xs">
        {/* Table Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 p-3.5 border-b border-border bg-muted/40">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
            <div className="relative w-64 sm:w-80">
              <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Tìm mã giao dịch, mã đơn hàng, ghi chú..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-9 w-full rounded-md border border-border bg-background pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-1 focus:ring-ring transition-colors"
              />
            </div>

            <div className="w-44 sm:w-52">
              <Select
                value={statusFilter}
                onValueChange={(val) => {
                  setStatusFilter(val);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Lọc trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
                  <SelectItem value="SUCCESS">Thành công</SelectItem>
                  <SelectItem value="PENDING">Chờ thanh toán</SelectItem>
                  <SelectItem value="FAILED">Thất bại</SelectItem>
                  <SelectItem value="REFUNDED">Đã hoàn tiền</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={loadPayments}
              disabled={loading}
              title="Đồng bộ dữ liệu từ payment-service"
              className="h-9 px-3 flex items-center gap-1.5 rounded-md border border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground transition-colors text-xs font-medium cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Đối soát</span>
            </button>
          </div>
        </div>

        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-11 w-full" />
              ))}
            </div>
          ) : error ? (
            <div className="py-12 text-center px-4">
              <AlertTriangle className="mx-auto size-10 text-rose-500 mb-3" />
              <h3 className="text-sm font-bold text-foreground">Không thể tải nhật ký giao dịch</h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">{error}</p>
              <button
                onClick={loadPayments}
                className="mt-4 px-3.5 py-1.5 rounded-md bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors cursor-pointer"
              >
                Thử lại
              </button>
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="py-14 text-center px-4">
              <CreditCard className="mx-auto size-10 text-muted-foreground/40 mb-3" />
              <h3 className="text-sm font-bold text-foreground">Không có giao dịch nào phù hợp</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Thử xóa bộ lọc hoặc thực hiện đồng bộ lại dữ liệu.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[125px]">Mã giao dịch</TableHead>
                    <TableHead className="w-[72px]">Đơn</TableHead>
                    <TableHead className="w-[105px]">Cổng</TableHead>
                    <TableHead className="w-[115px] text-right">Số tiền</TableHead>
                    <TableHead className="w-[115px]">Trạng thái</TableHead>
                    <TableHead>Ghi chú đối soát</TableHead>
                    <TableHead className="w-[120px]">Thời gian</TableHead>
                    <TableHead className="w-[105px] text-right">Thao tác</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedPayments.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell>
                        <span
                          className="font-mono text-[11px] font-semibold text-foreground block max-w-[115px] truncate"
                          title={p.transactionId}
                        >
                          {p.transactionId.slice(0, 13)}…
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="font-mono text-xs font-bold text-rose-600 dark:text-rose-400">
                          #{p.orderId}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px] font-medium whitespace-nowrap">
                          {PAYMENT_METHOD_LABELS[p.paymentMethod] || p.paymentMethod}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-bold text-xs text-foreground tabular-nums whitespace-nowrap">
                          {formatVND(p.amount)}
                        </span>
                      </TableCell>
                      <TableCell>{getStatusBadge(p.status)}</TableCell>
                      <TableCell>
                        <span
                          className="text-xs text-muted-foreground truncate max-w-[210px] xl:max-w-[280px] block"
                          title={p.message || ""}
                        >
                          {p.message || "—"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="text-[11px] text-muted-foreground whitespace-nowrap">
                          {formatDateVI(p.createdAt)}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {p.status === "SUCCESS" ? (
                          <button
                            onClick={() => {
                              setPaymentToRefund(p);
                              setRefundDialogOpen(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-[11px] font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <RotateCcw className="size-3 text-rose-500" />
                            <span>Hoàn tiền</span>
                          </button>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>

        {/* Pagination Footer */}
        {!loading && !error && filteredPayments.length > 0 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-muted/20 text-xs text-muted-foreground">
            <div>
              Hiển thị <span className="font-semibold text-foreground">{(currentPage - 1) * pageSize + 1}</span> -{" "}
              <span className="font-semibold text-foreground">
                {Math.min(currentPage * pageSize, filteredPayments.length)}
              </span>{" "}
              trong tổng số <span className="font-semibold text-foreground">{filteredPayments.length}</span> giao dịch
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="h-8 px-2.5 rounded-md border border-border bg-background font-medium text-foreground hover:bg-muted disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                Trước
              </button>
              <span className="px-2 text-foreground font-medium">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="h-8 px-2.5 rounded-md border border-border bg-background font-medium text-foreground hover:bg-muted disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                Sau
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* REFUND DIALOG */}
      <Dialog open={refundDialogOpen} onOpenChange={setRefundDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Xác Nhận Hoàn Tiền Giao Dịch</DialogTitle>
            <DialogDescription>
              Hoàn số tiền <strong>{formatVND(paymentToRefund?.amount)}</strong> cho đơn hàng #{paymentToRefund?.orderId} qua cổng{" "}
              {paymentToRefund?.paymentMethod ? PAYMENT_METHOD_LABELS[paymentToRefund.paymentMethod] || paymentToRefund.paymentMethod : ""}.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Lý do hoàn tiền *</label>
              <textarea
                rows={3}
                placeholder="Ví dụ: Khách đổi sang dòng máy khác, lỗi phần cứng bảo hành..."
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs focus:ring-1 focus:ring-ring focus:outline-hidden"
              />
            </div>
          </div>

          <DialogFooter>
            <button
              onClick={() => setRefundDialogOpen(false)}
              className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-muted-foreground hover:bg-muted cursor-pointer"
            >
              Hủy
            </button>
            <button
              onClick={handleProcessRefund}
              disabled={isRefunding}
              className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
            >
              {isRefunding ? "Đang xử lý..." : "Xác nhận hoàn tiền"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
