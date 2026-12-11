import React from "react";
import Link from "next/link";
import {
  Truck,
  RotateCcw,
  ShieldCheck,
  Headphones,
  MapPin,
  Wrench,
} from "lucide-react";
import { BrandLogo } from "./Header";

const VIP_SERVICES = [
  {
    icon: Truck,
    title: "Giao hàng siêu tốc 2H",
    desc: "Miễn phí nội thành & toàn quốc",
  },
  {
    icon: RotateCcw,
    title: "Đổi mới trong 30 ngày",
    desc: "Lỗi NSX 1 đổi 1 nhanh chóng",
  },
  {
    icon: ShieldCheck,
    title: "Bảo hành chính hãng 100%",
    desc: "Nguyên seal, đầy đủ hóa đơn VAT",
  },
  {
    icon: Wrench,
    title: "Hỗ trợ kỹ thuật tận nơi",
    desc: "Cài đặt, vệ sinh PC/Laptop miễn phí",
  },
];

export function Footer() {
  return (
    <div className="w-full mt-auto font-sans">
      {/* =================================================================
          PRE-FOOTER VIP SERVICE BAR (White Strip matching GearVN)
         ================================================================= */}
      <div className="w-full bg-white border-t border-[#E5E5E5]">
        <div className="tg-container py-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {VIP_SERVICES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-center gap-3.5 p-3.5 rounded-[8px] border border-[#E5E5E5] bg-[#FAFAFA]"
                >
                  <div className="w-10 h-10 rounded-[8px] bg-[#FEF2F2] border border-[#FECACA] text-[#C10007] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold text-[#1A1A1A] leading-tight">
                      {item.title}
                    </p>
                    <p className="text-[11.5px] text-[#666666] mt-0.5 leading-snug">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* =================================================================
          DARK 4-COLUMN FOOTER (#0A0A0A)
         ================================================================= */}
      <footer className="w-full bg-[#0A0A0A] text-[#D4D4D4] border-t border-white/10">
        <div className="tg-container py-10 lg:py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
            {/* Col 1: Brand & Address */}
            <div className="lg:col-span-4 space-y-4">
              <Link href="/" className="inline-block">
                <BrandLogo dark />
              </Link>
              <p className="text-xs text-[#A3A3A3] leading-relaxed max-w-sm">
                Hệ thống bán lẻ Laptop, PC Gaming, Màn hình, Smartphone và Gaming Gear
                chính hãng hàng đầu. Cam kết chuẩn cấu hình, bảo hành siêu tốc.
              </p>
              <div className="space-y-2 text-xs text-[#A3A3A3]">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#E53935] shrink-0 mt-0.5" />
                  <span>
                    Showroom: Số 298 Cầu Diễn, Minh Khai, Bắc Từ Liêm, Hà Nội
                    (Gần Đại học Công nghiệp Hà Nội)
                  </span>
                </div>
              </div>
            </div>

            {/* Col 2: Tổng đài hỗ trợ */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-[13px] font-bold uppercase tracking-wide text-white">
                Tổng đài hỗ trợ
              </h4>
              <ul className="space-y-2 text-xs max-w-[220px]">
                <li className="flex items-center justify-between gap-2">
                  <span className="text-[#A3A3A3]">Mua hàng:</span>
                  <a
                    href="tel:19001000"
                    className="font-bold text-[#60A5FA] hover:underline tabular-nums"
                  >
                    1900.1000
                  </a>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span className="text-[#A3A3A3]">Bảo hành:</span>
                  <a
                    href="tel:19001001"
                    className="font-bold text-[#60A5FA] hover:underline tabular-nums"
                  >
                    1900.1001
                  </a>
                </li>
                <li className="flex items-center justify-between gap-2">
                  <span className="text-[#A3A3A3]">Khiếu nại:</span>
                  <a
                    href="tel:19001002"
                    className="font-bold text-[#60A5FA] hover:underline tabular-nums"
                  >
                    1900.1002
                  </a>
                </li>
                <li className="pt-1 text-[#A3A3A3]">
                  <span className="inline-flex items-center gap-1.5 text-white font-semibold">
                    <Headphones className="w-3.5 h-3.5 text-[#E53935]" />
                    08:00 – 21:30 (T2 – CN)
                  </span>
                </li>
                <li className="text-[#A3A3A3]">Email: cskh@techgear.vn</li>
              </ul>
            </div>

            {/* Col 3: Về TechGear */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-[13px] font-bold uppercase tracking-wide text-white">
                Về TechGear
              </h4>
              <ul className="space-y-2 text-xs text-[#A3A3A3]">
                <li>
                  <Link href="/shop" className="hover:text-white transition-colors">
                    Giới thiệu TechGear
                  </Link>
                </li>
                <li>
                  <Link href="/category/1" className="hover:text-white transition-colors">
                    Laptop Gaming &amp; AI
                  </Link>
                </li>
                <li>
                  <Link href="/category/8" className="hover:text-white transition-colors">
                    Bàn phím cơ &amp; Gear
                  </Link>
                </li>
                <li>
                  <Link href="/category/11" className="hover:text-white transition-colors">
                    Màn hình Gaming
                  </Link>
                </li>
                <li>
                  <Link href="/shop?sort=price,asc" className="hover:text-white transition-colors">
                    Khuyến mãi tháng này
                  </Link>
                </li>
              </ul>
            </div>

            {/* Col 4: Chính sách & Tra cứu */}
            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-[13px] font-bold uppercase tracking-wide text-white">
                Chính sách &amp; Hỗ trợ
              </h4>
              <ul className="space-y-2 text-xs text-[#A3A3A3]">
                <li>
                  <Link href="/orders" className="hover:text-white transition-colors">
                    Tra cứu đơn hàng
                  </Link>
                </li>
                <li>
                  <Link href="/compare" className="hover:text-white transition-colors">
                    So sánh cấu hình
                  </Link>
                </li>
                <li>
                  <Link href="/cart" className="hover:text-white transition-colors">
                    Giỏ hàng &amp; Thanh toán
                  </Link>
                </li>
                <li>
                  <Link href="/profile" className="hover:text-white transition-colors">
                    Tài khoản thành viên
                  </Link>
                </li>
                <li>
                  <Link href="/search" className="hover:text-white transition-colors">
                    Tìm kiếm nâng cao
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Legal Bar */}
          <div className="mt-9 pt-5 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-3 text-[11.5px] text-[#8C8C8C]">
            <p>© 2026 Công ty TNHH Thương mại TechGear Việt Nam. Bảo lưu mọi quyền.</p>
            <p>
              Số 298 Cầu Diễn, Bắc Từ Liêm, Hà Nội · Hỗ trợ xuất hóa đơn VAT điện tử.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
