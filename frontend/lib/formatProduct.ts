import { ProductDto } from "@/types/catalog";

const RAW_SOURCE_PATTERN =
  /^\s*(\((?:GearVN|FPT Shop|CellphoneS|Phong Vũ|TheGioiDiDong|TGDĐ)[^)]*\)\s*)?(?:Nguon|Nguồn)\s*:\s*https?:\/\/\S+\s*/i;

export interface HardwareSpecItem {
  kind: "cpu" | "gpu" | "ram" | "ssd" | "screen" | "chip";
  label: string;
}

/**
 * Strips raw crawler provenance prefixes such as "(GearVN) Nguon: https://..."
 * so storefront cards and detail views never expose raw scrape metadata.
 */
export function cleanProductDescription(raw?: string | null): string {
  if (!raw) return "";
  const stripped = raw
    .replace(RAW_SOURCE_PATTERN, "")
    .replace(/(?:Nguon|Nguồn)\s*:\s*https?:\/\/\S+/gi, "")
    .replace(/^\s*[-|•·–—:,]+\s*/, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  return stripped;
}

/**
 * Extracts concise hardware spec highlights from product title/description
 * (e.g. "Core i7 · RTX 4060 · 16GB · 512GB") for clean retail cards & detail pages.
 */
export function extractSpecChips(
  product: Pick<ProductDto, "name" | "description" | "category">
): string[] {
  const chips: string[] = [];
  const name = product.name || "";

  const parenMatches = name.match(/\(([^)]+)\)/g);
  if (parenMatches) {
    for (const group of parenMatches) {
      const inner = group.slice(1, -1).trim();
      if (!inner || inner.length < 3) continue;
      const parts = inner
        .split(/\s+[-/|]\s+|,\s+/)
        .map((p) => p.trim())
        .filter((p) => p.length >= 2 && p.length <= 28);
      for (const p of parts) {
        if (chips.length < 4 && !chips.includes(p)) {
          chips.push(p);
        }
      }
    }
  }

  if (chips.length < 4) {
    const tokenRegex =
      /\b(\d{1,3}GB|\d{1,2}TB|5G|OLED|AMOLED|IPS|4K|2K|QHD|FHD|144Hz|165Hz|180Hz|240Hz|360Hz|RTX\s?\d{4}(?:\s?(?:Ti|Super))?|GTX\s?\d{4}|RX\s?\d{4}|Core\s?(?:i[3579]|Ultra\s?[579]|[3579])(?:\s?\d{4,5}[A-Z]{0,2})?|Ryzen\s?[3579](?:\s?\d{4}[A-Z]{0,2})?|M[1-4](?:\s?(?:Pro|Max))?|ANC|Bluetooth\s?5\.\d|Wi-?Fi\s?[67]E?)\b/gi;
    const found = name.match(tokenRegex);
    if (found) {
      for (const token of found) {
        const norm = token.trim();
        if (
          chips.length < 4 &&
          !chips.some((c) => c.toLowerCase() === norm.toLowerCase())
        ) {
          chips.push(norm);
        }
      }
    }
  }

  return chips;
}

/**
 * Extracts typed icon-ready hardware specs for the GearVN gray spec box inside product cards.
 */
export function extractGearvnSpecs(
  product: Pick<ProductDto, "name" | "description" | "category">
): HardwareSpecItem[] {
  const text = `${product.name || ""} ${cleanProductDescription(product.description)}`;
  const specs: HardwareSpecItem[] = [];
  const pushUnique = (kind: HardwareSpecItem["kind"], label: string) => {
    const clean = label.trim().replace(/\s{2,}/g, " ");
    if (!clean || clean.length < 2) return;
    if (
      specs.length < 4 &&
      !specs.some((s) => s.label.toLowerCase() === clean.toLowerCase())
    ) {
      specs.push({ kind, label: clean.slice(0, 22) });
    }
  };

  // CPU (supports Core i5-14400F, Core Ultra 9-285H, Core 5 - 210H, Core 7-240H, Ryzen 9-8940HX, Apple M3 Pro, Snapdragon...)
  const cpuMatch = text.match(
    /\b((?:Intel\s+)?(?:Core\s+)?(?:i[3579]|Ultra\s+[579]|[3579])(?:\s*-\s*\d{3,5}[A-Z]{0,2}|\s+\d{3,5}[A-Z]{0,2})|(?:Intel\s+)?Core\s+(?:i[3579]|Ultra\s+[579])|(?:AMD\s+)?Ryzen\s+[3579](?:\s*-\s*\d{4}[A-Z]{0,2}|\s+\d{4}[A-Z]{0,2})?|Apple\s+M[1-4](?:\s+(?:Pro|Max))?|Snapdragon\s+\d+\s?(?:Gen\s?\d)?|A1[6-9]\s?Pro|Dimensity\s+\d+)\b/i
  );
  if (cpuMatch) {
    pushUnique(
      "cpu",
      cpuMatch[1].replace(/^Intel\s+|^AMD\s+/i, "").replace(/\s*-\s*/g, "-")
    );
  }

  // GPU / VGA (supports RTX 5070Ti, RTX 5050, RX 6500XT, GTX 1650...)
  const gpuMatch = text.match(
    /\b((?:GeForce\s+)?RTX\s?\d{4}(?:\s?(?:Ti|Super))?|GTX\s?\d{4}(?:\s?Ti)?|(?:Radeon\s+)?RX\s?\d{4}(?:\s?(?:XT|XTX))?|Iris\s+Xe|Arc\s+Graphics)\b/i
  );
  if (gpuMatch) {
    pushUnique("gpu", gpuMatch[1].replace(/^GeForce\s+|^Radeon\s+/i, ""));
  }

  // Strip GPU VRAM tokens (e.g. "RTX 5070 8GB", "RTX 3050 6GB") before matching system RAM
  const textWithoutVram = text.replace(
    /\b(?:RTX|GTX|RX)\s?\d{4}(?:\s?(?:Ti|Super|XT|XTX))?\s+\d{1,2}\s?GB\b/gi,
    " "
  );

  // RAM
  const ramMatch = textWithoutVram.match(
    /\b((?:RAM\s*)?(?:8|12|16|24|32|48|64)\s?GB(?:\s?DDR[45])?)\b/i
  );
  if (ramMatch) {
    const val = ramMatch[1].replace(/^RAM\s*/i, "");
    pushUnique("ram", `RAM ${val}`);
  }

  // SSD / Storage
  const ssdMatch = text.match(/\b((?:SSD\s*)?(?:128|256|512)\s?GB|(?:SSD\s*)?[124]\s?TB)\b/i);
  if (ssdMatch) {
    const val = ssdMatch[1].replace(/^SSD\s*/i, "");
    pushUnique("ssd", `SSD ${val}`);
  }

  // Screen / Refresh Rate
  const screenMatch = text.match(
    /\b(\d{2}(?:\.\d)?\s?(?:"|inch)|(?:120|144|165|180|240|360)\s?Hz|(?:OLED|AMOLED|IPS|4K|2K|QHD|FHD)\s*(?:\d{2,3}Hz)?)\b/i
  );
  if (screenMatch && specs.length < 4) pushUnique("screen", screenMatch[1]);

  // Fill with remaining chips if fewer than 2 items found
  if (specs.length < 2) {
    const extraChips = extractSpecChips(product);
    for (const c of extraChips) {
      if (specs.length >= 4) break;
      pushUnique("chip", c);
    }
  }

  if (specs.length === 0) {
    pushUnique("chip", product.category?.name || "Chính hãng");
    pushUnique("chip", "Bảo hành 24T");
  } else if (specs.length === 1) {
    pushUnique("chip", "Chính hãng VAT");
  }

  return specs;
}

/**
 * Deterministic retail reference discount percentage for GearVN-style MSRP display.
 */
export function getRetailDiscountInfo(
  id: number,
  price: number
): { discountPct: number; originalPrice: number } {
  const pctTable = [12, 15, 18, 10, 22, 14, 20, 16, 25, 11];
  const discountPct = pctTable[Math.abs(id) % pctTable.length];
  const rawOriginal = price / (1 - discountPct / 100);
  const originalPrice = Math.round(rawOriginal / 10000) * 10000;
  return { discountPct, originalPrice };
}

/**
 * Returns a clean 1-line retail subtitle for ProductCard and admin tables.
 */
export function getProductSpecSummary(
  product: Pick<ProductDto, "name" | "description" | "category">
): string {
  const cleaned = cleanProductDescription(product.description);
  if (cleaned.length >= 12) {
    return cleaned;
  }

  const chips = extractSpecChips(product);
  if (chips.length >= 2) {
    return chips.join(" · ");
  }

  const catName = product.category?.name || "Thiết bị công nghệ";
  if (chips.length === 1) {
    return `${catName} chính hãng · ${chips[0]} · Bảo hành ủy quyền`;
  }

  return `${catName} chính hãng · Nguyên seal VAT · Bảo hành ủy quyền`;
}

export interface SpecTableRow {
  label: string;
  value: string;
}

const SPEC_KEY_LABELS: Record<string, string> = {
  mainboard: "Bo mạch chủ (Mainboard)",
  cpu: "Vi xử lý (CPU)",
  ram: "Bộ nhớ (RAM)",
  vga: "Card đồ họa (VGA)",
  gpu: "Card đồ họa (GPU)",
  ssd: "Ổ cứng (SSD)",
  hdd: "Ổ cứng (HDD)",
  "tản": "Tản nhiệt",
  "tản nhiệt": "Tản nhiệt",
  psu: "Nguồn (PSU)",
  case: "Vỏ máy (Case)",
  "màn hình": "Màn hình",
  "tấm nền": "Tấm nền",
  "tần số quét": "Tần số quét",
  "độ phân giải": "Độ phân giải",
  switch: "Switch bàn phím",
  "kết nối": "Kết nối",
  dpi: "Độ phân giải (DPI)",
  pin: "Thời lượng pin",
  "trọng lượng": "Trọng lượng",
  "bảo hành": "Bảo hành",
};

const SPEC_KIND_LABELS: Record<HardwareSpecItem["kind"], string> = {
  cpu: "Vi xử lý (CPU)",
  gpu: "Card đồ họa (GPU)",
  ram: "Bộ nhớ (RAM)",
  ssd: "Ổ cứng (SSD)",
  screen: "Màn hình",
  chip: "Thông số nổi bật",
};

/**
 * Splits raw GearVN description into clean prose intro + structured specification rows
 * so PDP never displays raw "— Thông số nổi bật: A: B | C: D" walls of text.
 */
export function parseProductNarrativeAndSpecs(
  product: Pick<ProductDto, "name" | "description" | "category">
): { intro: string; specRows: SpecTableRow[] } {
  const cleaned = cleanProductDescription(product.description);
  const specRows: SpecTableRow[] = [];
  let intro = cleaned;

  const markerIdx = cleaned.search(/(?:—|\s-\s)?\s*Thông số nổi bật\s*:/i);
  if (markerIdx !== -1) {
    intro = cleaned
      .slice(0, markerIdx)
      .replace(/[—\-\s]+$/, "")
      .trim();
    const specBlock = cleaned
      .slice(markerIdx)
      .replace(/^(?:—|\s-\s)?\s*Thông số nổi bật\s*:\s*/i, "")
      .trim();

    const segments = specBlock.split(/\s*\|\s*/);
    for (const seg of segments) {
      const colonIdx = seg.indexOf(":");
      if (colonIdx > 0) {
        const rawKey = seg.slice(0, colonIdx).trim();
        const rawVal = seg.slice(colonIdx + 1).trim();
        if (rawKey && rawVal) {
          const mapped =
            SPEC_KEY_LABELS[rawKey.toLowerCase()] || rawKey;
          if (!specRows.some((r) => r.label === mapped)) {
            specRows.push({ label: mapped, value: rawVal });
          }
        }
      }
    }
  }

  if (specRows.length === 0) {
    const fallbackSpecs = extractGearvnSpecs(product);
    for (const item of fallbackSpecs) {
      const label = SPEC_KIND_LABELS[item.kind];
      if (!specRows.some((r) => r.label === label && r.value === item.label)) {
        specRows.push({ label, value: item.label });
      }
    }
  }

  if (intro.length < 20) {
    const catName = product.category?.name || "Thiết bị công nghệ";
    intro = `${product.name} là sản phẩm ${catName.toLowerCase()} chính hãng phân phối tại TECHGEAR, cam kết nguyên seal, đầy đủ hóa đơn VAT và hỗ trợ đổi mới 30 ngày nếu phát sinh lỗi từ nhà sản xuất.`;
  }

  return { intro, specRows };
}

/**
 * Returns rich, clean description text for the Product Detail page.
 */
export function getProductDetailDescription(
  product: Pick<ProductDto, "name" | "description" | "category">
): string {
  const cleaned = cleanProductDescription(product.description);
  if (cleaned.length >= 20) {
    return cleaned;
  }

  const chips = extractSpecChips(product);
  const catName = product.category?.name || "Thiết bị công nghệ";
  if (chips.length > 0) {
    return `${product.name} thuộc dòng ${catName.toLowerCase()} chính hãng phân phối tại TECHGEAR. Cấu hình nổi bật: ${chips.join(", ")}. Sản phẩm nguyên seal, đầy đủ hóa đơn VAT và hưởng chính sách bảo hành ủy quyền chính hãng cùng đổi mới 30 ngày.`;
  }

  return `${product.name} là sản phẩm ${catName.toLowerCase()} chính hãng phân phối tại TECHGEAR, cam kết nguyên seal, đầy đủ hóa đơn VAT, bảo hành chính hãng và hỗ trợ đổi mới trong 30 ngày nếu phát sinh lỗi từ nhà sản xuất.`;
}
