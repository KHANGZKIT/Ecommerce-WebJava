"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { CheckCircle2, Package, ShieldCheck, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { ProtectedRoute } from "@/features/auth/AuthGuard";
import { useAuth } from "@/features/auth/AuthContext";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { getProfileApi, updateProfileApi } from "@/lib/api/profile";
import { UserProfileDto, UpdateUserProfileRequest } from "@/types/user";
import { ApiError } from "@/lib/api/client";

const NAME_REGEX = /^(?=.*\p{L})[\p{L}\s\-']+$/u;
const PHONE_REGEX = /^\+?[0-9]{10,15}$/;

function formatMemberSince(isoDateString?: string): string {
  if (!isoDateString) return "—";
  try {
    const d = new Date(isoDateString);
    if (isNaN(d.getTime())) return isoDateString;
    return `Tháng ${d.getMonth() + 1}, ${d.getFullYear()}`;
  } catch {
    return isoDateString;
  }
}

function getInitials(first?: string, last?: string): string {
  const f = first?.trim()?.[0] || "";
  const l = last?.trim()?.[0] || "";
  return (f + l).toUpperCase() || "TG";
}

function ProfileLoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-pulse">
      <div className="lg:col-span-4 tg-card p-6 h-56" />
      <div className="lg:col-span-8 tg-card p-8 h-96" />
    </div>
  );
}

function ProfileContent() {
  const { refreshUser } = useAuth();

  const [profile, setProfile] = useState<UserProfileDto | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [firstName, setFirstName] = useState<string>("");
  const [lastName, setLastName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");

  const [fieldErrors, setFieldErrors] = useState<{
    firstName?: string;
    lastName?: string;
    phone?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const loadProfile = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const data = await getProfileApi();
      setProfile(data);
      setFirstName(data.firstName || "");
      setLastName(data.lastName || "");
      setPhone(data.phone || "");
    } catch (err: unknown) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
          ? err.message
          : "Không thể lấy thông tin tài khoản.";
      setFetchError(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const validateForm = (): boolean => {
    const errors: { firstName?: string; lastName?: string; phone?: string } = {};

    const trimmedFirst = firstName.trim();
    if (trimmedFirst) {
      if (trimmedFirst.length < 2 || trimmedFirst.length > 100) {
        errors.firstName = "Tên phải từ 2 đến 100 ký tự.";
      } else if (!NAME_REGEX.test(trimmedFirst)) {
        errors.firstName = "Tên chỉ được chứa chữ cái, khoảng trắng và dấu gạch ngang.";
      }
    }

    const trimmedLast = lastName.trim();
    if (trimmedLast) {
      if (trimmedLast.length < 2 || trimmedLast.length > 100) {
        errors.lastName = "Họ và tên đệm phải từ 2 đến 100 ký tự.";
      } else if (!NAME_REGEX.test(trimmedLast)) {
        errors.lastName = "Họ và tên đệm chỉ được chứa chữ cái, khoảng trắng và dấu gạch ngang.";
      }
    }

    const trimmedPhone = phone.trim();
    if (trimmedPhone && !PHONE_REGEX.test(trimmedPhone)) {
      errors.phone = "Số điện thoại không hợp lệ (ví dụ: 0901234567).";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validateForm()) return;

    setIsSubmitting(true);
    setSubmitError(null);
    setSaveSuccess(false);

    try {
      const payload: UpdateUserProfileRequest = {
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
        phone: phone.trim() || null,
      };

      const updated = await updateProfileApi(payload);
      setProfile(updated);
      setFirstName(updated.firstName || "");
      setLastName(updated.lastName || "");
      setPhone(updated.phone || "");
      setSaveSuccess(true);
      toast.success("Cập nhật hồ sơ thành công!");

      try {
        localStorage.setItem("techgear_user_profile", JSON.stringify(updated));
      } catch {}
      await refreshUser();
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          setFieldErrors((prev) => ({
            ...prev,
            phone: "Số điện thoại này đã được sử dụng cho tài khoản khác.",
          }));
          setSubmitError(err.message || "Số điện thoại này đã được sử dụng.");
        } else if (err.status === 400) {
          if (err.errors && typeof err.errors === "object" && !Array.isArray(err.errors)) {
            setFieldErrors((prev) => ({
              ...prev,
              ...(err.errors as Record<string, string>),
            }));
          }
          setSubmitError(err.message || "Vui lòng kiểm tra lại thông tin đã nhập.");
        } else {
          setSubmitError("Không thể lưu thông tin. Vui lòng thử lại sau.");
        }
      } else if (err instanceof Error) {
        setSubmitError(err.message);
      } else {
        setSubmitError("Không thể lưu thông tin. Vui lòng thử lại sau.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (profile) {
      setFirstName(profile.firstName || "");
      setLastName(profile.lastName || "");
      setPhone(profile.phone || "");
    }
    setFieldErrors({});
    setSubmitError(null);
    setSaveSuccess(false);
  };

  const inputCls = (hasErr: boolean) =>
    `h-11 w-full bg-[#F5F5F5] focus:bg-white border rounded-[6px] px-3.5 text-sm text-[#1A1A1A] placeholder:text-[#8C8C8C] focus:outline-none transition-colors disabled:opacity-60 ${
      hasErr
        ? "border-[#DC2626] focus:border-[#DC2626]"
        : "border-[#D9D9D9] focus:border-[#C10007]"
    }`;

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[{ label: "Thông tin cá nhân", isCurrent: true }]}
      />

      <section className="pb-5 border-b border-[var(--hairline)]">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
          Thông tin cá nhân
        </h1>
        <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1">
          Quản lý hồ sơ liên hệ và chi tiết tài khoản thành viên TechGear của bạn.
        </p>
      </section>

      {isLoading ? (
        <ProfileLoadingSkeleton />
      ) : fetchError ? (
        <div className="p-8 max-w-xl mx-auto my-8 tg-card border-rose-200 text-center">
          <div className="w-12 h-12 mx-auto mb-3 rounded-[2px] bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="font-display text-lg font-bold text-[var(--ink)] mb-2">
            Không thể tải thông tin tài khoản
          </h2>
          <p className="text-sm text-rose-700 mb-6">{fetchError}</p>
          <button
            type="button"
            onClick={loadProfile}
            className="h-10 px-6 rounded-[2px] bg-[var(--brand)] text-white text-xs font-bold hover:bg-[var(--brand-hover)] cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Midnight-Accented Identity Card */}
          <aside className="lg:col-span-4 tg-card overflow-hidden">
            <div className="bg-[#0A0A0A] border-b-4 border-[#C10007] p-6 text-white">
              <div className="w-14 h-14 rounded-[8px] bg-[#C10007] flex items-center justify-center font-display font-extrabold text-xl mb-4">
                {getInitials(profile?.firstName, profile?.lastName)}
              </div>
              <h2 className="font-display text-lg font-bold leading-snug">
                {profile?.firstName && profile?.lastName
                  ? `${profile.firstName} ${profile.lastName}`
                  : profile?.firstName || profile?.lastName || "Thành viên TechGear"}
              </h2>
              <p className="text-xs text-slate-300 break-all mt-0.5">
                {profile?.email}
              </p>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--ink-muted)]">Thành viên từ</span>
                <span className="font-bold text-[var(--ink)]">
                  {formatMemberSince(profile?.createdAt)}
                </span>
              </div>

              <div className="pt-3 border-t border-[var(--hairline)] space-y-2">
                <Link
                  href="/orders"
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-[6px] bg-[#F5F5F5] hover:bg-[#FEF2F2] text-xs font-semibold text-[#1A1A1A] hover:text-[#C10007] transition-colors"
                >
                  <Package className="w-4 h-4 text-[var(--brand)]" />
                  Đơn hàng của tôi
                </Link>
              </div>
            </div>
          </aside>

          {/* RIGHT: Crisp Edit Form */}
          <main className="lg:col-span-8 tg-card p-6 sm:p-8">
            <div className="mb-6 pb-4 border-b border-[var(--hairline)]">
              <h2 className="font-display text-lg font-bold text-[var(--ink)]">
                Cập nhật thông tin
              </h2>
              <p className="text-xs text-[var(--ink-muted)] mt-1">
                Cập nhật họ tên và số điện thoại liên hệ. Địa chỉ email đăng nhập được bảo vệ cố định.
              </p>
            </div>

            {submitError && (
              <div
                role="alert"
                className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs font-medium text-rose-700"
              >
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="profile-lastname"
                    className="block text-xs font-bold text-[var(--ink)] mb-1.5"
                  >
                    Họ & tên đệm
                  </label>
                  <input
                    id="profile-lastname"
                    type="text"
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      if (fieldErrors.lastName)
                        setFieldErrors((p) => ({ ...p, lastName: undefined }));
                      setSaveSuccess(false);
                      setSubmitError(null);
                    }}
                    disabled={isSubmitting}
                    placeholder="Nguyễn Văn"
                    className={inputCls(!!fieldErrors.lastName)}
                  />
                  {fieldErrors.lastName && (
                    <p className="mt-1 text-xs text-rose-600">{fieldErrors.lastName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="profile-firstname"
                    className="block text-xs font-bold text-[var(--ink)] mb-1.5"
                  >
                    Tên
                  </label>
                  <input
                    id="profile-firstname"
                    type="text"
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      if (fieldErrors.firstName)
                        setFieldErrors((p) => ({ ...p, firstName: undefined }));
                      setSaveSuccess(false);
                      setSubmitError(null);
                    }}
                    disabled={isSubmitting}
                    placeholder="An"
                    className={inputCls(!!fieldErrors.firstName)}
                  />
                  {fieldErrors.firstName && (
                    <p className="mt-1 text-xs text-rose-600">{fieldErrors.firstName}</p>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <label
                    htmlFor="profile-email"
                    className="text-xs font-bold text-[var(--ink)]"
                  >
                    Địa chỉ email
                  </label>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-[var(--surface-ice)] text-[var(--brand-ink)] px-2 py-0.5 rounded-[2px]">
                    <ShieldCheck className="w-3 h-3" />
                    Cố định
                  </span>
                </div>
                <input
                  id="profile-email"
                  type="email"
                  disabled
                  value={profile?.email || ""}
                  className="h-11 w-full bg-[#EEEEEE] border border-[#D9D9D9] rounded-[6px] px-3.5 text-sm text-[#666666] cursor-not-allowed select-none"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-phone"
                  className="block text-xs font-bold text-[var(--ink)] mb-1.5"
                >
                  Số điện thoại
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (fieldErrors.phone)
                      setFieldErrors((p) => ({ ...p, phone: undefined }));
                    setSaveSuccess(false);
                    setSubmitError(null);
                  }}
                  disabled={isSubmitting}
                  placeholder="0901234567"
                  className={inputCls(!!fieldErrors.phone)}
                />
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs text-rose-600">{fieldErrors.phone}</p>
                )}
              </div>

              <div className="pt-4 border-t border-[var(--hairline)] flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="tg-press h-11 px-6 bg-[#C10007] hover:bg-[#9F0712] text-white font-bold text-sm rounded-[6px] disabled:opacity-50 cursor-pointer inline-flex items-center gap-2"
                >
                  {isSubmitting ? "Đang lưu..." : "Lưu thay đổi"}
                </button>

                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={isSubmitting}
                  className="h-11 px-5 bg-white border border-[#D9D9D9] hover:bg-[#F5F5F5] text-[#1A1A1A] font-semibold text-sm rounded-[6px] disabled:opacity-50 cursor-pointer"
                >
                  Hủy bỏ
                </button>

                {saveSuccess && (
                  <span className="text-xs font-bold text-emerald-600 inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Đã cập nhật thành công!
                  </span>
                )}
              </div>
            </form>
          </main>
        </div>
      )}
    </div>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <CustomerShell>
        <ProfileContent />
      </CustomerShell>
    </ProtectedRoute>
  );
}
