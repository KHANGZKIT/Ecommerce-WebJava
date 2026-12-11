import React from "react";
import { CustomerShell } from "@/components/layout/CustomerShell";
import { FlagshipHero } from "@/components/home/FlagshipHero";
import { CategoryStrip } from "@/components/home/CategoryStrip";
import { DualPromoBanners } from "@/components/home/DualPromoBanners";
import { TrustAndNewsletter } from "@/components/home/TrustAndNewsletter";
import { ProductCarousel } from "@/components/product/ProductCarousel";
import {
  getCategoriesApi,
  getProductsApi,
  getProductsByCategoryApi,
} from "@/lib/api/catalog";
import { CategoryDto, ProductDto } from "@/types/catalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let categories: CategoryDto[] = [];
  let newestProducts: ProductDto[] = [];
  let pcProducts: ProductDto[] = [];
  let laptopProducts: ProductDto[] = [];
  let monitorProducts: ProductDto[] = [];
  let keyboardProducts: ProductDto[] = [];
  let mouseProducts: ProductDto[] = [];
  let phoneProducts: ProductDto[] = [];
  let audioProducts: ProductDto[] = [];

  let isNewestError = false;
  let isLaptopError = false;
  let isPhoneError = false;
  let isAudioError = false;

  try {
    const [
      catRes,
      newestRes,
      pcRes,
      laptopRes,
      monitorRes,
      kbRes,
      mouseRes,
      phoneRes,
      audioRes,
    ] = await Promise.allSettled([
      getCategoriesApi(),
      getProductsApi({ sort: "createdAt,desc", size: 12 }),
      getProductsByCategoryApi(16, { size: 10 }),
      getProductsByCategoryApi(1, { size: 10 }),
      getProductsByCategoryApi(11, { size: 10 }),
      getProductsByCategoryApi(8, { size: 6 }),
      getProductsByCategoryApi(9, { size: 6 }),
      getProductsByCategoryApi(13, { size: 10 }),
      getProductsByCategoryApi(10, { size: 10 }),
    ]);

    if (catRes.status === "fulfilled") categories = catRes.value || [];

    if (newestRes.status === "fulfilled") {
      newestProducts = newestRes.value?.content || [];
    } else {
      isNewestError = true;
    }

    if (pcRes.status === "fulfilled") pcProducts = pcRes.value?.content || [];

    if (laptopRes.status === "fulfilled") {
      laptopProducts = laptopRes.value?.content || [];
    } else {
      isLaptopError = true;
    }

    if (monitorRes.status === "fulfilled") monitorProducts = monitorRes.value?.content || [];
    if (kbRes.status === "fulfilled") keyboardProducts = kbRes.value?.content || [];
    if (mouseRes.status === "fulfilled") mouseProducts = mouseRes.value?.content || [];

    if (phoneRes.status === "fulfilled") {
      phoneProducts = phoneRes.value?.content || [];
    } else {
      isPhoneError = true;
    }

    if (audioRes.status === "fulfilled") {
      audioProducts = audioRes.value?.content || [];
    } else {
      isAudioError = true;
    }
  } catch (error) {
    console.error("Failed to load catalog on homepage:", error);
  }

  const flashSalePool: ProductDto[] = [];
  const flashIds = new Set<number>();
  for (const item of [
    ...laptopProducts.slice(0, 2),
    ...monitorProducts.slice(0, 2),
    ...phoneProducts.slice(0, 2),
    ...newestProducts,
  ]) {
    if (!flashIds.has(item.id)) {
      flashIds.add(item.id);
      flashSalePool.push(item);
    }
  }

  const monitorAndGearPool: ProductDto[] = [];
  const gearIds = new Set<number>();
  for (const item of [...monitorProducts, ...keyboardProducts, ...mouseProducts]) {
    if (!gearIds.has(item.id)) {
      gearIds.add(item.id);
      monitorAndGearPool.push(item);
    }
  }

  return (
    <CustomerShell fullWidth>
      {/* EXACT GEARVN HOMEPAGE FLOW ON #F4F4F4 LIGHT GRAY CANVAS */}
      <div className="tg-container pt-3.5 pb-10 space-y-4 sm:space-y-5">
        {/* 1. 2:1 Hero Bento Slider + Right 2 Stacked Banners */}
        <FlagshipHero />

        {/* 2. Horizontal Category Shortcut Icon Strip */}
        <CategoryStrip categories={categories} />

        {/* 3. Vibrant GearVN Yellow FLASH SALE Shelf + Live Countdown */}
        <ProductCarousel
          variant="flash"
          title="FLASH SALE — GIẢM SỐC ĐẾN 35%"
          viewAllHref="/shop?sort=price,asc"
          viewAllText="Xem tất cả"
          products={flashSalePool}
          isError={isNewestError && isLaptopError && isPhoneError}
          mode="grid"
          maxGridItems={5}
          emptyMessage="Đang cập nhật ưu đãi Flash Sale hôm nay."
        />

        {/* 4. 4-Column Commercial Promo Banner Row */}
        <DualPromoBanners />

        {/* 5. PC bán chạy (16 SP thật từ GearVN) */}
        {pcProducts.length > 0 && (
          <ProductCarousel
            title="PC bán chạy"
            promoTag="Trả góp 0% · Giao lắp tận nơi"
            brandLinks={[
              { label: "PC RTX 5060", href: "/search?q=RTX+5060" },
              { label: "PC RTX 5070", href: "/search?q=RTX+5070" },
              { label: "PC i5", href: "/search?q=i5" },
              { label: "PC i7", href: "/search?q=i7" },
            ]}
            viewAllHref="/category/16"
            viewAllText="Xem tất cả"
            products={pcProducts}
            mode="carousel"
          />
        )}

        {/* 6. Laptop Gaming & Văn phòng bán chạy (189 SP) */}
        <ProductCarousel
          title="Laptop gaming bán chạy"
          promoTag="Miễn phí giao hàng · Trả góp 0%"
          brandLinks={[
            { label: "ACER", href: "/search?q=Acer" },
            { label: "ASUS", href: "/search?q=ASUS" },
            { label: "MSI", href: "/search?q=MSI" },
            { label: "LENOVO", href: "/search?q=Lenovo" },
            { label: "GIGABYTE", href: "/search?q=Gigabyte" },
            { label: "MACBOOK", href: "/search?q=MacBook" },
          ]}
          viewAllHref="/category/1"
          viewAllText="Xem tất cả"
          products={laptopProducts.length > 0 ? laptopProducts : newestProducts}
          isError={isLaptopError && isNewestError}
          mode="carousel"
          emptyMessage="Chưa có sản phẩm Laptop nào."
        />

        {/* 6. Màn hình chính hãng & Gaming Gear (Cat 11 + 8 + 9) */}
        {monitorAndGearPool.length > 0 && (
          <ProductCarousel
            title="Màn hình chính hãng & Gaming Gear"
            promoTag="Bảo hành 1 đổi 1"
            brandLinks={[
              { label: "Màn hình", href: "/category/11" },
              { label: "Bàn phím cơ", href: "/category/8" },
              { label: "Chuột Gaming", href: "/category/9" },
              { label: "Logitech", href: "/search?q=Logitech" },
              { label: "Razer", href: "/search?q=Razer" },
            ]}
            viewAllHref="/category/11"
            viewAllText="Xem tất cả"
            products={monitorAndGearPool}
            mode="carousel"
          />
        )}

        {/* 7. Điện thoại Flagship chính hãng (140 SP) */}
        {(phoneProducts.length > 0 || !isPhoneError) && (
          <ProductCarousel
            title="Điện thoại Flagship chính hãng"
            promoTag="Thu cũ đổi mới · VAT 100%"
            brandLinks={[
              { label: "IPHONE", href: "/search?q=iPhone" },
              { label: "SAMSUNG", href: "/search?q=Samsung" },
              { label: "XIAOMI", href: "/search?q=Xiaomi" },
            ]}
            viewAllHref="/category/13"
            viewAllText="Xem tất cả"
            products={phoneProducts}
            isError={isPhoneError}
            mode="carousel"
          />
        )}

        {/* 8. Tai nghe & Âm thanh chính hãng (103 SP) */}
        {(audioProducts.length > 0 || !isAudioError) && (
          <ProductCarousel
            title="Tai nghe & Âm thanh chính hãng"
            promoTag="Giao hàng toàn quốc"
            brandLinks={[
              { label: "SONY", href: "/search?q=Sony" },
              { label: "APPLE", href: "/search?q=AirPods" },
              { label: "JBL", href: "/search?q=JBL" },
            ]}
            viewAllHref="/category/10"
            viewAllText="Xem tất cả"
            products={audioProducts}
            isError={isAudioError}
            mode="carousel"
          />
        )}

        {/* 9. Newsletter CTA Band */}
        <TrustAndNewsletter />
      </div>
    </CustomerShell>
  );
}
