"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
  CreditCard,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/AuthContext";
import { ApiError } from "@/lib/api/client";
import { BrandLogo } from "@/components/layout/Header";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getValidRedirect(target: string | null): string | null {
  if (!target) return null;
  if (target.startsWith("/") && !target.startsWith("//") && !target.startsWith("/\\")) {
    const pathPart = target.split("?")[0];
    if (!pathPart.includes(":")) return target;
  }
  return null;
}

function LoginLoadingSkeleton() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--canvas)]">
      <div className="text-xs font-semibold text-[var(--ink-muted)] animate-pulse">
        Đang khởi tạo xác thực...
      </div>
    </div>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isAuthenticated, isLoading: authLoading, user } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const rawRedirect = searchParams.get("redirect") || searchParams.get("returnUrl");
  const validRedirect = getValidRedirect(rawRedirect);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      const destination =
        validRedirect || (user?.role === "ADMIN" ? "/admin" : "/shop");
      router.replace(destination);
    }
  }, [authLoading, isAuthenticated, user, router, validRedirect]);

  const validateForm = (): boolean => {
    let isValid = true;
    setEmailError(null);
    setPasswordError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setEmailError("Vui lòng nhập địa chỉ email.");
      isValid = false;
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError("Địa chỉ email không đúng định dạng.");
      isValid = false;
    }

    if (!password) {
      setPasswordError("Vui lòng nhập mật khẩu.");
      isValid = false;
    } else if (password.length < 8) {
      setPasswordError("Mật khẩu phải có ít nhất 8 ký tự.");
      isValid = false;
    }

    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validateForm()) return;

    setIsSubmitting(true);
    setServerError(null);

    try {
      await login({ email: email.trim(), password });

      let destination = validRedirect || "/shop";
      try {
        const savedUserJson = localStorage.getItem("techgear_user_profile");
        if (savedUserJson) {
          const savedUser = JSON.parse(savedUserJson);
          if (savedUser?.role === "ADMIN" && !validRedirect) {
            destination = "/admin";
          }
        }
      } catch {}

      toast.success("Đăng nhập thành công!");
      router.push(destination);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          setServerError("Email hoặc mật khẩu không chính xác.");
        } else if (err.status === 403) {
          setServerError("Tài khoản này đã bị khóa hoặc vô hiệu hóa.");
        } else if (err.status === 400) {
          if (err.errors && typeof err.errors === "object" && !Array.isArray(err.errors)) {
            if (err.errors.email) setEmailError(err.errors.email);
            if (err.errors.password) setPasswordError(err.errors.password);
          }
          setServerError(err.message || "Vui lòng kiểm tra lại thông tin đăng nhập.");
        } else {
          setServerError("Không thể kết nối đến máy chủ xác thực. Vui lòng thử lại sau.");
        }
      } else if (err instanceof Error) {
        setServerError(err.message);
      } else {
        setServerError("Không thể kết nối đến máy chủ xác thực.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[var(--canvas)] font-sans antialiased">
      {/* LEFT: GEARVN DARK OBSIDIAN & RED SHOWCASE PANEL */}
      <section className="hidden lg:flex lg:w-1/2 relative min-h-screen overflow-hidden bg-[#0A0A0A] flex-col justify-between p-12 text-white">
        <img
          src="/img/redesign/hero-flagship.jpg"
          alt="TechGear Gaming Hardware Showcase"
          className="absolute inset-0 w-full h-full object-cover object-right opacity-65 select-none pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-tr from-[#0A0A0A] via-[#1C0406]/82 to-[#0A0A0A]/70"
        />

        <div className="relative z-10">
          <Link href="/">
            <BrandLogo dark />
          </Link>
        </div>

        <div className="relative z-10 max-w-md space-y-5">
          <span className="inline-block px-3 py-1 rounded-[4px] bg-[#C10007] text-white text-xs font-bold uppercase tracking-wider">
            TECHGEAR MEMBER
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-black tracking-tight leading-[1.15]">
            Hệ Sinh Thái Gaming &amp; Công Nghệ
            <span className="block text-[#FFD500] mt-1">Chính Hãng Hàng Đầu</span>
          </h2>
          <p className="text-sm text-[#D4D4D4] leading-relaxed">
            Đăng nhập tài khoản TechGear để đồng bộ giỏ hàng, theo dõi đơn hàng theo thời gian thực và nhận voucher ưu đãi độc quyền.
          </p>

          <div className="grid grid-cols-1 gap-3 pt-2 text-xs text-white/90">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-[6px] bg-[#C10007]/25 border border-[#C10007]/50 flex items-center justify-center text-[#FFD500]">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <span>100% chính hãng nguyên seal · Hóa đơn VAT đầy đủ</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-[6px] bg-[#C10007]/25 border border-[#C10007]/50 flex items-center justify-center text-[#FFD500]">
                <Truck className="w-4 h-4" />
              </span>
              <span>Giao siêu tốc 2H nội thành &amp; miễn phí toàn quốc</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-[6px] bg-[#C10007]/25 border border-[#C10007]/50 flex items-center justify-center text-[#FFD500]">
                <CreditCard className="w-4 h-4" />
              </span>
              <span>Thanh toán MoMo bảo mật · Đổi mới 30 ngày</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-[#8C8C8C]">
          © 2026 TechGear Việt Nam · Hotline 1900.1000
        </div>
      </section>

      {/* RIGHT: CRISP WHITE LOGIN FORM */}
      <section className="w-full lg:w-1/2 min-h-screen flex flex-col justify-between p-6 sm:p-10 lg:p-14 bg-[var(--surface)]">
        <header className="flex items-center justify-between pb-5 border-b border-[var(--hairline)]">
          <div className="lg:hidden">
            <Link href="/">
              <BrandLogo />
            </Link>
          </div>
          <Link
            href="/shop"
            className="text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--brand)] transition-colors inline-flex items-center gap-1.5 ml-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại cửa hàng</span>
          </Link>
        </header>

        <main className="my-auto py-8 w-full max-w-[400px] mx-auto">
          <div className="mb-7">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)] mb-2">
              Chào mừng trở lại
            </h1>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
              Đăng nhập vào tài khoản TechGear để quản lý đơn hàng và tiếp tục mua sắm.
            </p>
          </div>

          {serverError && (
            <div
              role="alert"
              className="mb-6 p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-[6px] flex items-start gap-3"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <p className="text-xs font-medium text-rose-700 leading-snug">
                {serverError}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-bold text-[var(--ink)] mb-1.5"
              >
                Địa chỉ email
              </label>
              <input
                id="login-email"
                type="email"
                name="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError(null);
                  if (serverError) setServerError(null);
                }}
                disabled={isSubmitting}
                autoComplete="email"
                placeholder="tenban@email.com"
                className={`h-11 w-full px-3.5 bg-[#F5F5F5] focus:bg-white border rounded-[6px] text-sm text-[#1A1A1A] placeholder:text-[#8C8C8C] focus:outline-none transition-colors disabled:opacity-60 ${
                  emailError
                    ? "border-[#DC2626] focus:border-[#DC2626]"
                    : "border-[#D9D9D9] focus:border-[#C10007]"
                }`}
              />
              {emailError && (
                <p className="mt-1.5 text-xs text-rose-600 font-medium">{emailError}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-bold text-[var(--ink)] mb-1.5"
              >
                Mật khẩu
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError(null);
                    if (serverError) setServerError(null);
                  }}
                  disabled={isSubmitting}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className={`h-11 w-full pl-3.5 pr-11 bg-[#F5F5F5] focus:bg-white border rounded-[6px] text-sm text-[#1A1A1A] placeholder:text-[#8C8C8C] focus:outline-none transition-colors disabled:opacity-60 ${
                    passwordError
                      ? "border-[#DC2626] focus:border-[#DC2626]"
                      : "border-[#D9D9D9] focus:border-[#C10007]"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-faint)] hover:text-[var(--ink)] cursor-pointer"
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {passwordError && (
                <p className="mt-1.5 text-xs text-rose-600 font-medium">{passwordError}</p>
              )}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="tg-press h-12 w-full bg-[#C10007] hover:bg-[#9F0712] text-white text-sm font-bold uppercase tracking-wide rounded-[6px] disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Đang xác thực...</span>
                  </>
                ) : (
                  <span>Đăng nhập</span>
                )}
              </button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-[var(--hairline)] text-center">
            <p className="text-sm text-[var(--ink-muted)]">
              Bạn chưa có tài khoản?{" "}
              <Link
                href="/register"
                className="font-bold text-[#C10007] hover:underline underline-offset-4"
              >
                Đăng ký ngay
              </Link>
            </p>
          </div>
        </main>

        <footer className="pt-5 border-t border-[var(--hairline)] flex justify-between items-center text-xs text-[var(--ink-faint)]">
          <span>© 2026 TechGear Việt Nam</span>
          <span>Bảo mật SSL 256-bit</span>
        </footer>
      </section>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginLoadingSkeleton />}>
      <LoginContent />
    </Suspense>
  );
}
