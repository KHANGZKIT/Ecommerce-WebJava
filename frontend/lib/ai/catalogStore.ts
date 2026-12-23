import { ProductDto, Page } from "@/types/catalog";
import { normalizeVietnamese } from "./policyStore";

export interface IndexedProduct {
  raw: ProductDto;
  normalizedText: string;
  categoryNormalized: string;
}

const CACHE_TTL_MS = 2 * 60 * 1000;
let cachedIndex: {
  items: IndexedProduct[];
  fetchedAt: number;
  baseUrl: string;
} | null = null;

function getBackendBaseUrl(): string {
  return (
    process.env.BACKEND_API_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    "http://localhost:8080"
  ).replace(/\/+$/, "");
}

function buildIndexedProduct(p: ProductDto): IndexedProduct {
  const catName = p.category?.name || "";
  const desc = p.description || "";
  const combined = `${p.name} ${catName} ${p.sku || ""} ${desc}`;
  return {
    raw: p,
    normalizedText: normalizeVietnamese(combined),
    categoryNormalized: normalizeVietnamese(catName),
  };
}

export async function loadCatalogIndex(forceRefresh = false): Promise<IndexedProduct[]> {
  const baseUrl = getBackendBaseUrl();
  const now = Date.now();
  if (
    !forceRefresh &&
    cachedIndex &&
    cachedIndex.baseUrl === baseUrl &&
    now - cachedIndex.fetchedAt < CACHE_TTL_MS &&
    cachedIndex.items.length > 0
  ) {
    return cachedIndex.items;
  }

  try {
    const res = await fetch(`${baseUrl}/api/v1/products?page=0&size=1000`, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return cachedIndex?.items || [];
    }

    const data = (await res.json()) as Page<ProductDto>;
    const list = Array.isArray(data?.content) ? data.content : [];
    const activeItems = list
      .filter((p) => p && p.active !== false)
      .map(buildIndexedProduct);

    cachedIndex = {
      items: activeItems,
      fetchedAt: now,
      baseUrl,
    };
    return activeItems;
  } catch {
    return cachedIndex?.items || [];
  }
}

export async function fetchProductsByIds(ids: number[]): Promise<ProductDto[]> {
  const baseUrl = getBackendBaseUrl();
  const uniqueIds = Array.from(new Set(ids.filter((id) => Number.isFinite(id) && id > 0))).slice(0, 4);
  if (uniqueIds.length === 0) return [];

  const results = await Promise.allSettled(
    uniqueIds.map(async (id) => {
      const res = await fetch(`${baseUrl}/api/v1/products/${id}`, {
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return (await res.json()) as ProductDto;
    })
  );

  return results
    .filter((r): r is PromiseFulfilledResult<ProductDto> => r.status === "fulfilled")
    .map((r) => r.value);
}
