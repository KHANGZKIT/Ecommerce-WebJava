# TECHGEAR — GEARVN Retail Commerce Design System (v4.0)

> **Exact Live Benchmark:** [https://gearvn.com](https://gearvn.com) (captured live at `1440×900` via browser inspection) + community reference repos (`docs/design-references/web-gearvn`, `docs/design-references/gearvn.com`).  
> **Stack:** Next.js 16 (App Router) · React 19 · Tailwind CSS v4 · `Inter` + `JetBrains Mono` · shadcn/ui (Radix) · Embla Carousel · Sonner.

---

## 1. Exact GearVN Color Tokens (`:root`)

| Role | Token | Hex | Usage |
|---|---|---|---|
| **Navbar Red** | `--gvn-red` | `#C10007` | Sticky Top Header Row 1, Sale Prices, Primary `MUA NGAY` CTA |
| **Navbar Dark Red** | `--gvn-red-dark` | `#9F0712` | `DANH MỤC` active/hover button, Primary button hover |
| **Brand Red** | `--gvn-red-bright` | `#E53935` | Flash Sale accents, VIP badges, promo ribbons |
| **Dark Obsidian** | `--gvn-dark` | `#0A0A0A` | Cart & Login buttons in red header, Countdown tiles, 5-Col Footer |
| **Page Canvas** | `--canvas` | `#F4F4F4` | Cool light gray retail backdrop so white shelves pop cleanly |
| **Card Surface** | `--surface` | `#FFFFFF` | Product cards, shelves, sub-nav, PDP cards, forms |
| **Spec Box Gray** | `--surface-spec` | `#F5F5F5` | Iconic GearVN gray hardware spec box inside Product Cards |
| **Red Subtle** | `--surface-red-soft` | `#FEF2F2` | `Ưu đãi đi kèm` / Gift promo box on PDP |
| **Discount Pill** | `--discount-bg` / `--discount-text` | `#FFE2E2` / `#E7000B` | `-5%`, `-15%`, `Giảm 34%` badges |
| **Action Link Blue** | `--link-blue` / `--link-blue-bg` | `#155DFC` / `#EFF6FF` | `Xem tất cả >`, `+ Thêm vào so sánh`, promo pills |
| **Primary Text** | `--ink` | `#1A1A1A` | Headings, titles, main copy |
| **Secondary Text** | `--ink-muted` | `#737373` | Original strikethrough price, secondary specs, metadata |
| **Border Hairline** | `--hairline` | `#E5E5E5` | 1px card & section borders |

---

## 2. Geometry & Typography

- **Font Family:** `Inter` (`400, 500, 600, 700, 800`, Vietnamese subset) — identical to live `gearvn.com` + `JetBrains Mono` strictly for tabular countdowns and SKUs.
- **Border Radii (Exact GearVN Scale):** `4px` (`--radius-sm` pills/inputs), `6px` (`--radius-md` buttons/spec box), `8px` (`--radius-lg` cards/banners/shelves), `12px` max for modals. Never bubbly pill buttons.
- **Container:** `max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8`.

---

## 3. Core Screen Blueprints (Exact GearVN Parity)

1. **Sticky 2-Row Header (`117px`):**
   - Row 1 (`72–76px`, `#C10007`): White Logo · White `"Bạn cần tìm gì?"` search input · Hotline `1900.1000` · Showroom · Tra cứu đơn · Dark `#0A0A0A` Cart button + Dark `#0A0A0A` `Đăng nhập` button.
   - Row 2 (`42px`, `#FFFFFF`, `border-b #E5E5E5`): `DANH MỤC` dropdown trigger + horizontal links (`TẤT CẢ KHUYẾN MÃI`, `HÀNG MỚI VỀ`, `SO SÁNH CẤU HÌNH`, `TRA CỨU ĐƠN HÀNG`, `BUILD PC / LAPTOP`, `SHOWROOM`).
2. **Homepage (`/`):**
   - **2:1 Hero Bento Row**: Left Hero Slider (`lg:col-span-8`) + Right 2 Stacked Sub-Banners (`lg:col-span-4`, `gap-2`).
   - **Horizontal Category Shortcut Strip**: Single-row white bar with icon tiles for all 10 categories + Flash Deals.
   - **Flash Sale Band**: Vibrant Red/Yellow header + `#0A0A0A` live countdown + 5-col white Product Cards.
   - **Category Product Shelves**: White bordered containers with Title + Red `"Miễn phí giao hàng"` badge + right brand filter links + Blue `"Xem tất cả >"` + 5-col Product Cards featuring the iconic `#F5F5F5` hardware spec box (`CPU / GPU / RAM / SSD / Màn hình`), strikethrough original price, `#FFE2E2` `-XX%` badge, bold `#C10007` sale price, `#EFF6FF` blue promo pill, and `+ So sánh` + Quick-Add button.
   - **Pre-Footer VIP Service Strip (White) + 5-Column `#0A0A0A` Dark Footer**.
3. **Product Detail Page (`/products/[id]`):**
   - 3-column desktop fold (`4 / 5 / 3` cols): Left Gallery + `Thông số nổi bật` · Center H1 + Red Price + Orange `Mua kèm giá sốc / Ưu đãi` box + `56px` Red `MUA NGAY` button + Blue `Thêm vào giỏ` · Right `Ưu đãi đi kèm` (`#FEF2F2`) + `DỊCH VỤ VIP TECHGEAR` card.
4. **Catalog, Compare, Cart, Checkout, Orders, Auth & Admin Console:**
   - Strictly unified with `#C10007` GearVN Red, `#0A0A0A` Dark Obsidian, `#F4F4F4` Canvas, `#FFFFFF` Cards, and `#155DFC` Link Blue across all 19 routes.
