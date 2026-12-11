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
  Award,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/features/auth/AuthContext";
import { ApiError } from "@/lib/api/client";
import { BrandLogo } from "@/components/layout/Header";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
const PHONE_REGEX = /^\+?[0-9]{10,15}$/;
const NAME_REGEX = /^(?=.*\p{L})[\p{L}\s\-']+$/u;

function getValidRedirect(target: string | null): string | null {
  if (!target) return null;
  if (target.startsWith("/") && !target.startsWith("//") && !target.startsWith("/\\")) {
    const pathPart = target.split("?")[0];
    if (!pathPart.includes(":")) return target;
  }
  return null;
}

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register, isAuthenticated, isLoading: authLoading } = useAuth();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [firstNameError, setFirstNameError] = useState<string | null>(null);
  const [lastNameError, setLastNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | null>(null);

  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const rawRedirect = searchParams.get("redirect") || searchParams.get("returnUrl");
  const validRedirect = getValidRedirect(rawRedirect);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace(validRedirect || "/shop");
    }
  }, [authLoading, isAuthenticated, router, validRedirect]);

  const validateForm = (): boolean => {
    let isValid = true;
    setFirstNameError(null);
    setLastNameError(null);
    setEmailError(null);
    setPhoneError(null);
    setPasswordError(null);
    setConfirmPasswordError(null);

    const trimmedFirst = firstName.trim();
    if (!trimmedFirst) {
      setFirstNameError("Vui lòng nhập tên.");
      isValid = false;
    } else if (trimmedFirst.length < 2 || trimmedFirst.length > 100) {
      setFirstNameError("Tên phải từ 2 đến 100 ký tự.");
      isValid = false;
    } else if (!NAME_REGEX.test(trimmedFirst)) {
      setFirstNameError("Tên chỉ được chứa chữ cái, khoảng trắng và dấu gạch ngang.");
      isValid = false;
    }

    const trimmedLast = lastName.trim();
    if (!trimmedLast) {
      setLastNameError("Vui lòng nhập họ & tên đệm.");
      isValid = false;
    } else if (trimmedLast.length < 2 || trimmedLast.length > 100) {
      setLastNameError("Họ và tên đệm phải từ 2 đến 100 ký tự.");
      isValid = false;
    } else if (!NAME_REGEX.test(trimmedLast)) {
      setLastNameError("Họ và tên đệm chỉ được chứa chữ cái, khoảng trắng và dấu gạch ngang.");
      isValid = false;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setEmailError("Vui lòng nhập địa chỉ email.");
      isValid = false;
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      setEmailError("Địa chỉ email không đúng định dạng.");
      isValid = false;
    }

    const trimmedPhone = phone.trim();
    if (trimmedPhone && !PHONE_REGEX.test(trimmedPhone)) {
      setPhoneError("Số điện thoại không hợp lệ (ví dụ: 0901234567).");
      isValid = false;
    }

    if (!password) {
      setPasswordError("Vui lòng nhập mật khẩu.");
      isValid = false;
    } else if (password.length < 8) {
      setPasswordError("Mật khẩu phải có ít nhất 8 ký tự.");
      isValid = false;
    } else if (!PASSWORD_REGEX.test(password)) {
      setPasswordError(
        "Mật khẩu phải gồm chữ hoa, chữ thường, số và ký tự đặc biệt (@$!%*?&)."
      );
      isValid = false;
    }

    if (!confirmPassword) {
      setConfirmPasswordError("Vui lòng xác nhận lại mật khẩu.");
      isValid = false;
    } else if (confirmPassword !== password) {
      setConfirmPasswordError("Mật khẩu xác nhận không khớp.");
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
      const trimmedPhone = phone.trim();
      await register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone: trimmedPhone || undefined,
      });

      toast.success("Tạo tài khoản TechGear thành công!");
      router.push(validRedirect || "/shop");
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          const msg =
            err.message || "Tài khoản với email hoặc số điện thoại này đã tồn tại.";
          if (msg.toLowerCase().includes("phone")) {
            setPhoneError("Số điện thoại này đã được sử dụng.");
          } else {
            setEmailError("Địa chỉ email này đã được sử dụng.");
          }
          setServerError(msg);
        } else if (err.status === 400) {
          if (err.errors && typeof err.errors === "object" && !Array.isArray(err.errors)) {
            if (err.errors.firstName) setFirstNameError(err.errors.firstName);
            if (err.errors.lastName) setLastNameError(err.errors.lastName);
            if (err.errors.email) setEmailError(err.errors.email);
            if (err.errors.phone) setPhoneError(err.errors.phone);
            if (err.errors.password) setPasswordError(err.errors.password);
          }
          setServerError(err.message || "Vui lòng kiểm tra lại thông tin đăng ký.");
        } else {
          setServerError("Không thể hoàn tất đăng ký. Vui lòng thử lại sau.");
        }
      } else if (err instanceof Error) {
        setServerError(err.message);
      } else {
        setServerError("Không thể hoàn tất đăng ký. Vui lòng thử lại sau.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldCls = (hasErr: boolean) =>
    `h-11 w-full px-3.5 bg-[#F5F5F5] focus:bg-white border rounded-[6px] text-sm text-[#1A1A1A] placeholder:text-[#8C8C8C] focus:outline-none transition-colors disabled:opacity-60 ${
      hasErr
        ? "border-[#DC2626] focus:border-[#DC2626]"
        : "border-[#D9D9D9] focus:border-[#C10007]"
    }`;

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#F4F4F4] font-sans antialiased">
      {/* LEFT: GEARVN DARK OBSIDIAN & RED SHOWCASE PANEL */}
      <section className="hidden lg:flex lg:w-1/2 relative min-h-screen overflow-hidden bg-[#0A0A0A] flex-col justify-between p-12 text-white">
        <img
          src="/img/redesign/promo-flash.jpg"
          alt="TechGear Gaming Hardware Membership"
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
            ĐĂNG KÝ THÀNH VIÊN
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-black tracking-tight leading-[1.15]">
            Gia Nhập Cộng Đồng
            <span className="block text-[#FFD500] mt-1">TechGear Gaming</span>
          </h2>
          <p className="text-sm text-[#D4D4D4] leading-relaxed">
            Mở khóa đặc quyền mua sắm sớm, theo dõi đơn hàng trực tuyến và bảo hành điện tử nhanh chóng.
          </p>

          <div className="grid grid-cols-1 gap-3 pt-2 text-xs text-white/90">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-[6px] bg-[#C10007]/25 border border-[#C10007]/50 flex items-center justify-center text-[#FFD500]">
                <Award className="w-4 h-4" />
              </span>
              <span>Ưu đãi độc quyền &amp; mã giảm giá thành viên</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-[6px] bg-[#C10007]/25 border border-[#C10007]/50 flex items-center justify-center text-[#FFD500]">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <span>Cam kết 100% chính hãng, hóa đơn VAT đầy đủ</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-[6px] bg-[#C10007]/25 border border-[#C10007]/50 flex items-center justify-center text-[#FFD500]">
                <Truck className="w-4 h-4" />
              </span>
              <span>Giao siêu tốc 2H nội thành &amp; đổi mới 30 ngày</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-[#8C8C8C]">
          © 2026 TechGear Việt Nam · Hotline 1900.1000
        </div>
      </section>

      {/* RIGHT: CRISP WHITE REGISTRATION FORM */}
      <section className="w-full lg:w-1/2 min-h-screen flex flex-col justify-between p-6 sm:p-10 lg:p-14 bg-[var(--surface)]">
        <header className="flex items-center justify-between pb-5 border-b border-[var(--hairline)]">
          <div className="lg:hidden">
            <Link href="/">
              <BrandLogo />
            </Link>
          </div>
          <Link
            href="/login"
            className="text-xs font-semibold text-[var(--ink-muted)] hover:text-[var(--brand)] transition-colors inline-flex items-center gap-1.5 ml-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại đăng nhập</span>
          </Link>
        </header>

        <main className="my-auto py-8 w-full max-w-[440px] mx-auto">
          <div className="mb-6">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)] mb-2">
              Tạo tài khoản TechGear
            </h1>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
              Điền thông tin để trở thành thành viên và bắt đầu mua sắm thiết bị công nghệ chính hãng.
            </p>
          </div>

          {serverError && (
            <div
              role="alert"
              className="mb-5 p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-[6px] flex items-start gap-3"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <p className="text-xs font-medium text-rose-700 leading-snug">
                {serverError}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="register-lastname"
                  className="block text-xs font-bold text-[var(--ink)] mb-1.5"
                >
                  Họ & tên đệm
                </label>
                <input
                  id="register-lastname"
                  type="text"
                  name="lastName"
                  value={lastName}
                  onChange={(e) => {
                    setLastName(e.target.value);
                    if (lastNameError) setLastNameError(null);
                    if (serverError) setServerError(null);
                  }}
                  disabled={isSubmitting}
                  placeholder="Nguyễn Văn"
                  className={fieldCls(!!lastNameError)}
                />
                {lastNameError && (
                  <p className="mt-1 text-xs text-rose-600 font-medium">{lastNameError}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="register-firstname"
                  className="block text-xs font-bold text-[var(--ink)] mb-1.5"
                >
                  Tên
                </label>
                <input
                  id="register-firstname"
                  type="text"
                  name="firstName"
                  value={firstName}
                  onChange={(e) => {
                    setFirstName(e.target.value);
                    if (firstNameError) setFirstNameError(null);
                    if (serverError) setServerError(null);
                  }}
                  disabled={isSubmitting}
                  placeholder="An"
                  className={fieldCls(!!firstNameError)}
                />
                {firstNameError && (
                  <p className="mt-1 text-xs text-rose-600 font-medium">{firstNameError}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-xs font-bold text-[var(--ink)] mb-1.5"
              >
                Địa chỉ email
              </label>
              <input
                id="register-email"
                type="email"
                name="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError(null);
                  if (serverError) setServerError(null);
                }}
                disabled={isSubmitting}
                placeholder="tenban@email.com"
                className={fieldCls(!!emailError)}
              />
              {emailError && (
                <p className="mt-1 text-xs text-rose-600 font-medium">{emailError}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-phone"
                className="block text-xs font-bold text-[var(--ink)] mb-1.5"
              >
                Số điện thoại (Tùy chọn)
              </label>
              <input
                id="register-phone"
                type="tel"
                name="phone"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (phoneError) setPhoneError(null);
                  if (serverError) setServerError(null);
                }}
                disabled={isSubmitting}
                placeholder="0901234567"
                className={fieldCls(!!phoneError)}
              />
              {phoneError && (
                <p className="mt-1 text-xs text-rose-600 font-medium">{phoneError}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-xs font-bold text-[var(--ink)] mb-1.5"
              >
                Mật khẩu
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError(null);
                    if (serverError) setServerError(null);
                  }}
                  disabled={isSubmitting}
                  placeholder="••••••••"
                  className={`${fieldCls(!!passwordError)} pr-11`}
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
              {passwordError ? (
                <p className="mt-1 text-xs text-rose-600 font-medium">{passwordError}</p>
              ) : (
                <p className="mt-1 text-[11px] text-[var(--ink-faint)]">
                  Tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt (@$!%*?&)
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="register-confirm-password"
                className="block text-xs font-bold text-[var(--ink)] mb-1.5"
              >
                Xác nhận mật khẩu
              </label>
              <div className="relative">
                <input
                  id="register-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (confirmPasswordError) setConfirmPasswordError(null);
                    if (serverError) setServerError(null);
                  }}
                  disabled={isSubmitting}
                  placeholder="••••••••"
                  className={`${fieldCls(!!confirmPasswordError)} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-faint)] hover:text-[var(--ink)] cursor-pointer"
                  aria-label={showConfirmPassword ? "Ẩn mật khẩu xác nhận" : "Hiện mật khẩu xác nhận"}
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {confirmPasswordError && (
                <p className="mt-1 text-xs text-rose-600 font-medium">
                  {confirmPasswordError}
                </p>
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
                    <span>Đang tạo tài khoản...</span>
                  </>
                ) : (
                  <span>Đăng ký ngay</span>
                )}
              </button>
            </div>
          </form>

          <div className="mt-7 pt-5 border-t border-[var(--hairline)] text-center">
            <p className="text-sm text-[var(--ink-muted)]">
              Đã có tài khoản?{" "}
              <Link
                href="/login"
                className="font-bold text-[#C10007] hover:underline underline-offset-4"
              >
                Đăng nhập ngay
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

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--canvas)] text-xs text-[var(--ink-muted)]">
          Đang tải...
        </div>
      }
    >
      <RegisterContent />
    </Suspense>
  );
}
