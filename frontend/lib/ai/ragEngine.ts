import {
  AiChatMessage,
  AiChatResponse,
  AiCitation,
  AiCompareProductBreakdown,
  AiCompareResponse,
  AiProductCard,
  AiQueryIntent,
  AiSearchResponse,
  PolicyChunk,
} from "./types";
import { loadPolicyChunks, normalizeVietnamese } from "./policyStore";
import {
  IndexedProduct,
  fetchProductsByIds,
  loadCatalogIndex,
} from "./catalogStore";
import { ProductDto } from "@/types/catalog";

const STOP_WORDS = new Set([
  "la", "va", "cua", "cho", "co", "khong", "voi", "nhung", "cac", "mot", "nhu",
  "the", "nao", "gi", "toi", "minh", "em", "anh", "chi", "ban", "muon", "can",
  "mua", "tim", "xem", "tu", "van", "nen", "chon", "goi", "y", "may", "cai",
  "chiec", "hang", "san", "pham", "tot", "nhat", "duoc", "khong", "nhe", "a",
  "oi", "shop", "techgear", "o", "tai", "trong", "khi", "den", "tu", "hay",
  "hoac", "rat", "tam", "khoang", "gia", "trieu", "tr", "dong", "vnd",
]);

const CATEGORY_SYNONYMS: Array<{ label: string; categoryKey: string; patterns: RegExp[] }> = [
  {
    label: "Laptop",
    categoryKey: "laptop",
    patterns: [/\blaptop\b/, /\bnotebook\b/, /\bmacbook\b/, /\bultrabook\b/, /\bmay tinh xach tay\b/],
  },
  {
    label: "Máy tính để bàn / PC",
    categoryKey: "may tinh de ban",
    patterns: [/\bpc\b/, /\bbuild pc\b/, /\bmay tinh de ban\b/, /\bdesktop\b/, /\bcase pc\b/, /\bbo pc\b/],
  },
  {
    label: "Màn hình",
    categoryKey: "man hinh",
    patterns: [/\bman hinh\b/, /\bmonitor\b/, /\bdisplay\b/, /\btan so quet\b/, /\b200hz\b/, /\b240hz\b/, /\b280hz\b/, /\b600hz\b/],
  },
  {
    label: "Điện thoại",
    categoryKey: "dien thoai",
    patterns: [/\bdien thoai\b/, /\bsmartphone\b/, /\biphone\b/, /\bgalaxy\b/, /\bxiaomi\b/, /\bredmi\b/, /\bpoco\b/],
  },
  {
    label: "Bàn phím cơ",
    categoryKey: "ban phim",
    patterns: [/\bban phim\b/, /\bkeyboard\b/, /\bphim co\b/, /\bswitch\b/, /\brapid trigger\b/, /\bkeychron\b/, /\bakko\b/],
  },
  {
    label: "Chuột máy tính",
    categoryKey: "chuot",
    patterns: [/\bchuot\b/, /\bmouse\b/, /\blogitech\b/, /\bdpi\b/],
  },
  {
    label: "Tai nghe",
    categoryKey: "tai nghe",
    patterns: [/\btai nghe\b/, /\bheadset\b/, /\bheadphone\b/, /\bearphone\b/, /\bairpods\b/, /\bam thanh\b/],
  },
  {
    label: "Phụ kiện công nghệ",
    categoryKey: "phu kien",
    patterns: [/\bphu kien\b/, /\bcap\b/, /\bsac\b/, /\bhub\b/, /\bwebcam\b/, /\bloa\b/, /\bbalo\b/],
  },
];

const SPEC_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: "RTX 5080", regex: /\brtx\s*5080\b/ },
  { label: "RTX 5070", regex: /\brtx\s*5070\b/ },
  { label: "RTX 5060", regex: /\brtx\s*5060\b/ },
  { label: "RTX 5050", regex: /\brtx\s*5050\b/ },
  { label: "RTX 4070", regex: /\brtx\s*4070\b/ },
  { label: "RTX 4060", regex: /\brtx\s*4060\b/ },
  { label: "RTX 4050", regex: /\brtx\s*4050\b/ },
  { label: "RTX 3050", regex: /\brtx\s*3050\b/ },
  { label: "Core Ultra", regex: /\bcore\s*ultra\b|\bultra\s*[x]?[579]\b/ },
  { label: "Core i7 / Core 7", regex: /\b(core\s*i7|i7|core\s*7)\b/ },
  { label: "Core i5 / Core 5", regex: /\b(core\s*i5|i5|core\s*5)\b/ },
  { label: "Ryzen", regex: /\bryzen\b/ },
  { label: "RAM 32GB", regex: /\b32\s*gb\b/ },
  { label: "RAM 16GB", regex: /\b16\s*gb\b/ },
  { label: "SSD 1TB", regex: /\b1\s*tb\b/ },
  { label: "SSD 512GB", regex: /\b512\s*gb\b/ },
  { label: "2K / QHD", regex: /\b(2k|qhd|2560)\b/ },
  { label: "4K", regex: /\b4k\b/ },
  { label: "OLED", regex: /\boled\b/ },
  { label: "IPS", regex: /\bips\b/ },
  { label: "200Hz+", regex: /\b(200|210|220|240|255|260|280|300|360|600)\s*hz\b/ },
  { label: "Không dây", regex: /\b(khong day|wireless|bluetooth|2\.4ghz)\b/ },
  { label: "ASUS / ROG", regex: /\b(asus|rog|tuf|zenbook|vivobook)\b/ },
  { label: "Acer / Nitro", regex: /\b(acer|nitro|predator|aspire)\b/ },
  { label: "MSI", regex: /\bmsi\b/ },
  { label: "Lenovo", regex: /\b(lenovo|legion|loq|thinkpad|ideapad)\b/ },
  { label: "LG UltraGear", regex: /\b(lg|ultragear)\b/ },
  { label: "BenQ Zowie", regex: /\b(benq|zowie)\b/ },
  { label: "Razer", regex: /\brazer\b/ },
  { label: "Logitech", regex: /\blogitech\b/ },
  { label: "Apple", regex: /\b(apple|macbook|iphone|ipad|airpods)\b/ },
];

const POLICY_KEYWORDS = [
  "bao hanh", "doi tra", "doi moi", "1 doi 1", "giao hang", "ship", "freeship",
  "hoa toc", "2h", "showroom", "dia chi", "cau dien", "hotline", "mo cua",
  "lien he", "tra gop", "thanh toan", "momo", "vat", "hoa don", "chinh sach",
  "ve sinh", "lap dat", "cong nghiep", "email", "khieu nai", "cod",
];

// Simple in-memory rate limit to protect API quota during public demo
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkAiRateLimit(ip: string, maxPerMinute = 25): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (bucket.count >= maxPerMinute) return false;
  bucket.count += 1;
  return true;
}

export function formatVnd(price: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(Math.round(price))}₫`;
}

export function parseQueryIntent(rawQuery: string): AiQueryIntent {
  const norm = normalizeVietnamese(rawQuery);
  let minPrice: number | undefined;
  let maxPrice: number | undefined;

  // Range: "tu 15 den 25 trieu" or "15 - 25tr"
  const rangeMatch = norm.match(
    /(?:tu\s+)?(\d+(?:[.,]\d+)?)\s*(?:tr|trieu|m)?\s*(?:-|den|toi)\s*(\d+(?:[.,]\d+)?)\s*(tr|trieu|m)\b/
  );
  if (rangeMatch) {
    const a = parseFloat(rangeMatch[1].replace(",", "."));
    const b = parseFloat(rangeMatch[2].replace(",", "."));
    if (!isNaN(a) && !isNaN(b) && b >= a && b <= 250) {
      minPrice = Math.round(a * 1_000_000);
      maxPrice = Math.round(b * 1_000_000);
    }
  } else {
    // Under: "duoi 25tr", "khong qua 20 trieu", "<= 15tr", "tam 20tr"
    const underMatch = norm.match(
      /(?:duoi|<=|<|toi da|khong qua|chua toi|chua den|re hon)\s*(\d+(?:[.,]\d+)?)\s*(tr|trieu|m|k|nghin|ngan)\b/
    );
    const overMatch = norm.match(
      /(?:tren|>=|>|tu|toi thieu|lon hon|cao hon)\s*(\d+(?:[.,]\d+)?)\s*(tr|trieu|m|k|nghin|ngan)\b/
    );
    const approxMatch = norm.match(
      /(?:tam|khoang|ngan sach|quanh|gia)\s*(\d+(?:[.,]\d+)?)\s*(tr|trieu|m|k|nghin|ngan)\b/
    );

    const toVnd = (numStr: string, unit: string) => {
      const val = parseFloat(numStr.replace(",", "."));
      if (isNaN(val)) return undefined;
      if (unit === "k" || unit === "nghin" || unit === "ngan") return Math.round(val * 1_000);
      return Math.round(val * 1_000_000);
    };

    if (underMatch) maxPrice = toVnd(underMatch[1], underMatch[2]);
    if (overMatch) minPrice = toVnd(overMatch[1], overMatch[2]);
    if (!underMatch && !overMatch && approxMatch) {
      const mid = toVnd(approxMatch[1], approxMatch[2]);
      if (mid) {
        minPrice = Math.round(mid * 0.72);
        maxPrice = Math.round(mid * 1.18);
      }
    }
  }

  const categoryHints: string[] = [];
  for (const cat of CATEGORY_SYNONYMS) {
    if (cat.patterns.some((re) => re.test(norm))) {
      categoryHints.push(cat.label);
    }
  }

  const specHints: string[] = [];
  for (const spec of SPEC_PATTERNS) {
    if (spec.regex.test(norm)) {
      specHints.push(spec.label);
    }
  }

  const useCases: string[] = [];
  if (/\b(gaming|choi game|fps|valorant|cs2|esports|aaa|game)\b/.test(norm)) {
    useCases.push("Gaming");
  }
  if (/\b(it|lap trinh|code|dev|docker|sinh vien|cntt|phan mem)\b/.test(norm)) {
    useCases.push("Lập trình / CNTT");
  }
  if (/\b(do hoa|render|dung phim|edit|video|photoshop|premiere|blender|3d)\b/.test(norm)) {
    useCases.push("Đồ họa / Dựng phim");
  }
  if (/\b(van phong|hoc tap|mong nhe|pin trau|di chuyen)\b/.test(norm)) {
    useCases.push("Văn phòng / Học tập");
  }

  const isPolicyQuery = POLICY_KEYWORDS.some((kw) => norm.includes(kw));

  return {
    minPrice,
    maxPrice,
    categoryHints,
    specHints,
    useCases,
    isPolicyQuery,
  };
}

function tokenize(text: string): string[] {
  return normalizeVietnamese(text)
    .split(/\s+/)
    .filter((tok) => tok.length >= 2 && !STOP_WORDS.has(tok));
}

function scorePolicyChunk(chunk: PolicyChunk, normQuery: string, tokens: string[]): number {
  let score = 0;
  for (const kw of POLICY_KEYWORDS) {
    if (normQuery.includes(kw) && chunk.normalizedText.includes(kw)) {
      score += 6;
    }
  }
  for (const tok of tokens) {
    if (chunk.normalizedText.includes(tok)) {
      score += normalizeVietnamese(chunk.sectionTitle).includes(tok) ? 3 : 1.5;
    }
  }
  return score;
}

export function retrievePolicyChunks(query: string, topK = 3): PolicyChunk[] {
  const chunks = loadPolicyChunks();
  const normQuery = normalizeVietnamese(query);
  const tokens = tokenize(query);

  return chunks
    .map((chunk) => ({ chunk, score: scorePolicyChunk(chunk, normQuery, tokens) }))
    .filter((x) => x.score >= 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((x) => x.chunk);
}

interface ScoredProduct {
  item: IndexedProduct;
  score: number;
  reasons: string[];
}

function scoreProduct(
  item: IndexedProduct,
  intent: AiQueryIntent,
  normQuery: string,
  tokens: string[]
): ScoredProduct {
  let score = 0;
  const reasons: string[] = [];
  const p = item.raw;
  const hay = item.normalizedText;

  // 1. Category alignment (strong signal)
  if (intent.categoryHints.length > 0) {
    let matchedCat = false;
    for (const hint of intent.categoryHints) {
      const def = CATEGORY_SYNONYMS.find((c) => c.label === hint);
      if (def && item.categoryNormalized.includes(def.categoryKey)) {
        score += 18;
        reasons.push(`Đúng danh mục ${hint}`);
        matchedCat = true;
      }
    }
    if (!matchedCat) {
      score -= 8;
    }
  }

  // 2. Price budget alignment
  if (intent.maxPrice !== undefined) {
    if (p.price <= intent.maxPrice) {
      score += 10;
      reasons.push(`Trong ngân sách ≤ ${formatVnd(intent.maxPrice)}`);
    } else if (p.price <= intent.maxPrice * 1.1) {
      score += 1;
    } else {
      score -= 14;
    }
  }
  if (intent.minPrice !== undefined) {
    if (p.price >= intent.minPrice) {
      score += 6;
    } else {
      score -= 10;
    }
  }

  // 3. Hardware spec hints
  for (const specHint of intent.specHints) {
    const def = SPEC_PATTERNS.find((s) => s.label === specHint);
    if (def && def.regex.test(hay)) {
      score += 12;
      reasons.push(`Có ${specHint}`);
    }
  }

  // 4. Use-case semantic boosts
  if (intent.useCases.includes("Gaming")) {
    if (/\b(gaming|rtx|nitro|rog|tuf|legion|loq|predator|zowie|ultragear|200hz|240hz|280hz|600hz|blackshark|razer|logitech)\b/.test(hay)) {
      score += 7;
      if (!reasons.includes("Phù hợp Gaming")) reasons.push("Phù hợp Gaming");
    }
  }
  if (intent.useCases.includes("Lập trình / CNTT")) {
    if (/\b(16\s*gb|32\s*gb)\b/.test(hay) && /\b(core|i5|i7|ryzen|ultra|m[1-4])\b/.test(hay)) {
      score += 8;
      reasons.push("Cấu hình tốt cho lập trình");
    }
  }
  if (intent.useCases.includes("Đồ họa / Dựng phim")) {
    if (/\b(rtx|oled|2k|qhd|4k|32\s*gb|zenbook|macbook)\b/.test(hay)) {
      score += 8;
      reasons.push("Tối ưu đồ họa & màu sắc");
    }
  }
  if (intent.useCases.includes("Văn phòng / Học tập")) {
    if (/\b(aspire lite|vivobook|zenbook|ideapad|macbook|14 inch|15\.6 inch|ultra|core 5|ryzen 5)\b/.test(hay)) {
      score += 6;
      reasons.push("Phù hợp học tập & văn phòng");
    }
  }

  // 5. Direct lexical overlap (BM25-lite)
  const nameNorm = normalizeVietnamese(p.name);
  let matchedTokens = 0;
  for (const tok of tokens) {
    if (nameNorm.includes(tok)) {
      score += 4.5;
      matchedTokens += 1;
    } else if (hay.includes(tok)) {
      score += 2;
      matchedTokens += 1;
    }
  }

  if (normQuery.length >= 4 && nameNorm.includes(normQuery)) {
    score += 14;
    reasons.unshift("Khớp trực tiếp tên máy");
  }

  // Slight stock boost so in-stock items rank cleanly
  if (p.stockQuantity > 0) {
    score += 1.5;
  } else {
    score -= 4;
  }

  // Require some relevance if query has tokens and no category/budget matched
  if (matchedTokens === 0 && reasons.length === 0) {
    score = 0;
  }

  return {
    item,
    score,
    reasons: Array.from(new Set(reasons)).slice(0, 3),
  };
}

function getGeminiConfig() {
  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  const model = (process.env.GEMINI_MODEL || "gemini-2.5-flash").trim();
  return { apiKey, model, enabled: Boolean(apiKey) };
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  if (magA === 0 || magB === 0) return 0;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

async function tryGeminiSemanticRerank(
  query: string,
  candidates: ScoredProduct[]
): Promise<ScoredProduct[]> {
  const { apiKey, enabled } = getGeminiConfig();
  if (!enabled || candidates.length <= 2) return candidates;

  const topSlice = candidates.slice(0, 12);
  try {
    const texts = [
      query,
      ...topSlice.map(
        (c) =>
          `${c.item.raw.name} | Danh mục: ${c.item.raw.category?.name || ""} | Giá: ${formatVnd(c.item.raw.price)}`
      ),
    ];

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:batchEmbedContents?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(4500),
        body: JSON.stringify({
          requests: texts.map((t) => ({
            model: "models/text-embedding-004",
            content: { parts: [{ text: t }] },
          })),
        }),
      }
    );

    if (!res.ok) return candidates;
    const data = (await res.json()) as {
      embeddings?: Array<{ values?: number[] }>;
    };
    const embeddings = data?.embeddings;
    if (!embeddings || embeddings.length !== texts.length) return candidates;

    const queryVec = embeddings[0]?.values;
    if (!queryVec || queryVec.length === 0) return candidates;

    const reranked = topSlice.map((c, idx) => {
      const docVec = embeddings[idx + 1]?.values;
      const sim = docVec ? cosineSimilarity(queryVec, docVec) : 0;
      return {
        ...c,
        score: c.score + sim * 20,
      };
    });

    reranked.sort((a, b) => b.score - a.score);
    return [...reranked, ...candidates.slice(12)];
  } catch {
    return candidates;
  }
}

async function callGeminiJson<T>(
  systemInstruction: string,
  userPrompt: string
): Promise<{ data: T; usedModel: string } | null> {
  const { apiKey, model, enabled } = getGeminiConfig();
  if (!enabled) return null;

  const modelCandidates = Array.from(
    new Set([model, "gemini-2.5-flash-lite", "gemini-2.0-flash", "gemini-2.0-flash-lite"])
  );

  for (const candidateModel of modelCandidates) {
    try {
      const generationConfig: Record<string, unknown> = {
        temperature: 0.25,
        responseMimeType: "application/json",
        maxOutputTokens: 1200,
      };
      if (candidateModel.startsWith("gemini-2.5")) {
        generationConfig.thinkingConfig = { thinkingBudget: 0 };
      }

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(candidateModel)}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(12000),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents: [{ role: "user", parts: [{ text: userPrompt }] }],
            generationConfig,
          }),
        }
      );

      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        console.warn(`[Gemini ${candidateModel}] HTTP ${res.status}: ${errText.slice(0, 180)}`);
        continue;
      }

      const payload = (await res.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };
      const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) continue;

      const cleaned = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
      const parsed = JSON.parse(cleaned) as T;
      return { data: parsed, usedModel: candidateModel };
    } catch (err) {
      console.warn(
        `[Gemini ${candidateModel}] Error:`,
        err instanceof Error ? err.message : String(err)
      );
    }
  }

  return null;
}

function toProductCard(p: ProductDto, reason?: string, score?: number): AiProductCard {
  return {
    id: p.id,
    name: p.name,
    price: p.price,
    stockQuantity: p.stockQuantity,
    imageUrl: p.imageUrl,
    categoryName: p.category?.name,
    sku: p.sku,
    reason,
    score: score !== undefined ? Math.round(score) : undefined,
  };
}

function buildFallbackChatAnswer(
  intent: AiQueryIntent,
  products: ScoredProduct[],
  policies: PolicyChunk[]
): string {
  const lines: string[] = [];

  if (policies.length > 0) {
    lines.push("Thông tin từ chính sách TECHGEAR:");
    for (const pol of policies.slice(0, 2)) {
      const compact = pol.content.replace(/\*\*/g, "").split("\n").slice(0, 3).join(" ");
      lines.push(`• **${pol.sectionTitle}**: ${compact}`);
    }
  }

  if (products.length > 0) {
    if (lines.length > 0) lines.push("");
    const budgetNote =
      intent.maxPrice !== undefined
        ? ` trong tầm giá ≤ ${formatVnd(intent.maxPrice)}`
        : "";
    lines.push(
      `Dưới đây là ${products.length} sản phẩm phù hợp nhất hiện có trong kho TECHGEAR${budgetNote}:`
    );
    for (const sp of products.slice(0, 4)) {
      const stockLabel =
        sp.item.raw.stockQuantity > 0
          ? `Còn ${sp.item.raw.stockQuantity} SP`
          : "Tạm hết hàng";
      const reason = sp.reasons.length > 0 ? ` — ${sp.reasons.join(", ")}` : "";
      lines.push(
        `• **${sp.item.raw.name}** — ${formatVnd(sp.item.raw.price)} (${stockLabel})${reason}`
      );
    }
    lines.push(
      "\n*(Chế độ truy xuất RAG cục bộ — gắn GEMINI_API_KEY trên server để bật phân tích hội thoại sâu bằng Gemini 2.5 Flash.)*"
    );
  } else if (lines.length === 0) {
    lines.push(
      "Hiện TECHGEAR chưa tìm thấy sản phẩm khớp chính xác với yêu cầu này trong kho dữ liệu. Bạn thử nêu rõ hơn loại thiết bị (Laptop, PC, Màn hình, Tai nghe, Bàn phím...) hoặc ngân sách dự kiến nhé!"
    );
  }

  return lines.join("\n");
}

export async function runRagChat(
  message: string,
  history: AiChatMessage[] = [],
  productContextId?: number
): Promise<AiChatResponse> {
  const start = Date.now();
  const intent = parseQueryIntent(message);
  const normQuery = normalizeVietnamese(message);
  const tokens = tokenize(message);

  const [catalog, allPolicyChunks] = await Promise.all([
    loadCatalogIndex(),
    Promise.resolve(loadPolicyChunks()),
  ]);

  const matchedPolicies = retrievePolicyChunks(message, 3);

  // If chatting from a PDP page, guarantee that product is included in context
  let contextProduct: ProductDto | null = null;
  if (productContextId) {
    const found = catalog.find((c) => c.raw.id === productContextId);
    contextProduct = found ? found.raw : null;
  }

  // Score products
  let scoredProducts = catalog
    .map((item) => scoreProduct(item, intent, normQuery, tokens))
    .filter((s) => s.score > 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 16);

  // Rerank with Gemini Embeddings when GEMINI_API_KEY is available
  scoredProducts = await tryGeminiSemanticRerank(message, scoredProducts);
  const topProducts = scoredProducts.slice(0, intent.isPolicyQuery && intent.categoryHints.length === 0 ? 2 : 5);

  const { model, enabled } = getGeminiConfig();

  const contextLines: string[] = [];
  if (contextProduct) {
    contextLines.push(
      `[SẢN PHẨM KHÁCH ĐANG XEM] ID=${contextProduct.id} | Tên: ${contextProduct.name} | Giá: ${formatVnd(contextProduct.price)} | Tồn kho: ${contextProduct.stockQuantity} | Danh mục: ${contextProduct.category?.name || ""} | SKU: ${contextProduct.sku || ""} | Mô tả: ${(contextProduct.description || "").slice(0, 500)}`
    );
  }
  if (topProducts.length > 0) {
    contextLines.push("[DỮ LIỆU SẢN PHẨM TRUY XUẤT TỪ CSDL TECHGEAR]");
    for (const sp of topProducts) {
      const p = sp.item.raw;
      contextLines.push(
        `- ID=${p.id} | Tên: ${p.name} | Giá: ${formatVnd(p.price)} | Tồn kho: ${p.stockQuantity} | Danh mục: ${p.category?.name || ""} | SKU: ${p.sku || ""} | Chi tiết: ${(p.description || "").slice(0, 260)}`
      );
    }
  }
  if (matchedPolicies.length > 0) {
    contextLines.push("[TÀI LIỆU CHÍNH SÁCH TECHGEAR]");
    for (const pol of matchedPolicies) {
      contextLines.push(
        `- Nguồn: ${pol.sourceFile} | Mục: ${pol.sectionTitle}\n  ${pol.content}`
      );
    }
  }

  let answer = "";
  let selectedIds: number[] = topProducts.slice(0, 4).map((p) => p.item.raw.id);
  let mode: "gemini-rag" | "rag-retrieval" = "rag-retrieval";
  let usedModelName = model;

  if (enabled) {
    const historyBlock = history
      .slice(-4)
      .map((h) => `${h.role === "user" ? "Khách" : "TECHGEAR AI"}: ${h.content}`)
      .join("\n");

    const systemInstruction = `Bạn là Trợ lý Tư vấn AI chính thức của TECHGEAR (Showroom Số 298 Cầu Diễn, Bắc Từ Liêm, Hà Nội — gần Đại học Công nghiệp Hà Nội).
QUY TẮC CHỐNG BỊA ĐẶT (RAG STRICT GROUNDING):
1. CHỈ sử dụng thông tin sản phẩm, giá bán, tồn kho, SKU và chính sách nằm trong phần [NGỮ CẢNH RAG] được cung cấp.
2. TUYỆT ĐỐI KHÔNG tự bịa giá tiền, model, khuyến mãi hay số lượng tồn kho không có trong ngữ cảnh.
3. Nếu không có sản phẩm phù hợp trong ngữ cảnh, hãy trả lời trung thực là kho hiện chưa có đúng mẫu đó và gợi ý khách xem /shop hoặc nới tiêu chí.
4. Trả lời bằng tiếng Việt tự nhiên, ngắn gọn, rõ ràng, gạch đầu dòng dễ đọc (không quá 180 từ).
5. Bắt buộc trả về JSON hợp lệ theo cấu trúc:
{
  "answer": "Nội dung tư vấn tiếng Việt rõ ràng",
  "recommendedProductIds": [id1, id2]
}`;

    const userPrompt = `${historyBlock ? `[LỊCH SỬ GẦN ĐÂY]\n${historyBlock}\n\n` : ""}[NGỮ CẢNH RAG]\n${contextLines.join("\n") || "(Không có dữ liệu khớp)"}\n\n[CÂU HỎI CỦA KHÁCH]\n${message}`;

    const aiCall = await callGeminiJson<{
      answer?: string;
      recommendedProductIds?: number[];
    }>(systemInstruction, userPrompt);
    const aiResult = aiCall?.data;

    if (aiCall && aiResult?.answer) {
      answer = aiResult.answer.trim();
      mode = "gemini-rag";
      usedModelName = aiCall.usedModel;
      if (Array.isArray(aiResult.recommendedProductIds)) {
        const validSet = new Set([
          ...topProducts.map((p) => p.item.raw.id),
          ...(contextProduct ? [contextProduct.id] : []),
        ]);
        const filtered = aiResult.recommendedProductIds
          .map(Number)
          .filter((id) => validSet.has(id));
        if (filtered.length > 0) {
          selectedIds = Array.from(new Set(filtered)).slice(0, 4);
        }
      }
    }
  }

  if (!answer) {
    answer = buildFallbackChatAnswer(intent, topProducts, matchedPolicies);
  }

  const cardPool = new Map<number, { product: ProductDto; reason?: string; score?: number }>();
  if (contextProduct) {
    cardPool.set(contextProduct.id, { product: contextProduct, reason: "Sản phẩm đang xem" });
  }
  for (const sp of topProducts) {
    cardPool.set(sp.item.raw.id, {
      product: sp.item.raw,
      reason: sp.reasons[0],
      score: sp.score,
    });
  }

  const recommendedProducts: AiProductCard[] = selectedIds
    .map((id) => cardPool.get(id))
    .filter((x): x is { product: ProductDto; reason?: string; score?: number } => Boolean(x))
    .map((x) => toProductCard(x.product, x.reason, x.score));

  const citations: AiCitation[] = [
    ...matchedPolicies.map((pol) => ({
      type: "policy" as const,
      source: pol.sourceFile,
      title: `${pol.docTitle} — ${pol.sectionTitle}`,
      snippet: pol.content.replace(/\*\*/g, "").slice(0, 120),
    })),
    ...recommendedProducts.map((p) => ({
      type: "product" as const,
      source: `product_db #${p.id}`,
      title: p.name,
      snippet: `${formatVnd(p.price)} · Tồn kho: ${p.stockQuantity}`,
      productId: p.id,
    })),
  ];

  return {
    answer,
    recommendedProducts,
    citations,
    intent,
    mode,
    model: mode === "gemini-rag" ? usedModelName : "hybrid-lexical-rag",
    latencyMs: Date.now() - start,
    catalogCount: catalog.length,
    policyChunksScanned: allPolicyChunks.length,
  };
}

function buildFallbackComparison(
  products: ProductDto[],
  priority: string
): Omit<AiCompareResponse, "latencyMs"> {
  const sortedByPrice = [...products].sort((a, b) => a.price - b.price);
  const cheapest = sortedByPrice[0];
  const mostExpensive = sortedByPrice[sortedByPrice.length - 1];

  const extractHighlights = (p: ProductDto) => {
    const text = normalizeVietnamese(`${p.name} ${p.description || ""}`);
    const pros: string[] = [];
    const cons: string[] = [];
    let score = 70;

    if (p.id === cheapest.id && products.length > 1) {
      pros.push(`Giá tốt nhất nhóm (${formatVnd(p.price)})`);
      score += 6;
    }
    if (/rtx\s*50[678]0/.test(text)) {
      pros.push("GPU RTX 50 series thế hệ mới, hiệu năng cao");
      score += 14;
    } else if (/rtx\s*40[67]0/.test(text)) {
      pros.push("Card đồ họa rời RTX 40 series cân game & đồ họa mượt");
      score += 10;
    } else if (/rtx\s*(3050|4050|5050)/.test(text)) {
      pros.push("Có card rời NVIDIA RTX phù hợp game phổ thông & đồ họa");
      score += 7;
    }
    if (/\b32\s*gb\b/.test(text)) {
      pros.push("RAM 32GB thoải mái đa nhiệm, Docker & dựng phim");
      score += 8;
    } else if (/\b16\s*gb\b/.test(text)) {
      pros.push("RAM 16GB đáp ứng tốt học tập & lập trình");
      score += 4;
    }
    if (/\b(oled|2k|qhd|4k)\b/.test(text)) {
      pros.push("Màn hình chất lượng cao (OLED / độ phân giải 2K–4K)");
      score += 6;
    }
    if (/\b(200|210|220|240|255|280|300|600)\s*hz\b/.test(text)) {
      pros.push("Tần số quét rất cao, lợi thế lớn cho game FPS");
      score += 7;
    }
    if (p.stockQuantity > 0) {
      pros.push(`Sẵn kho (${p.stockQuantity} sản phẩm)`);
    } else {
      cons.push("Hiện đang tạm hết hàng");
      score -= 15;
    }
    if (p.id === mostExpensive.id && products.length > 1 && mostExpensive.price > cheapest.price * 1.25) {
      cons.push(`Mức giá cao hơn đáng kể (${formatVnd(p.price)})`);
    }
    if (pros.length === 0) pros.push("Cấu hình cân đối trong phân khúc");
    if (cons.length === 0) cons.push("Cần đối chiếu thêm nhu cầu nâng cấp RAM/SSD thực tế");

    const bestFor =
      score >= 86
        ? "Người dùng hiệu năng cao, Gaming nặng / Đồ họa"
        : p.id === cheapest.id
        ? "Tối ưu ngân sách, học tập & nhu cầu phổ thông"
        : "Cân bằng hiệu năng và chi phí";

    return {
      productId: p.id,
      productName: p.name,
      score: Math.min(98, Math.max(55, score)),
      pros: pros.slice(0, 3),
      cons: cons.slice(0, 2),
      bestFor,
    };
  };

  const breakdown: AiCompareProductBreakdown[] = products.map(extractHighlights);
  const pickBudget = normalizeVietnamese(priority).includes("ngan sach");
  const winner = pickBudget
    ? breakdown.find((b) => b.productId === cheapest.id) || breakdown[0]
    : [...breakdown].sort((a, b) => b.score - a.score)[0];

  return {
    summary: `Đã đối chiếu trực tiếp ${products.length} sản phẩm theo tiêu chí "${priority || "Cân bằng hiệu năng / giá"}".`,
    recommendedProductId: winner?.productId ?? null,
    recommendedProductName: winner?.productName ?? null,
    reason: winner
      ? `${winner.productName} đạt điểm phù hợp ${winner.score}/100 nhờ ${winner.pros.join("; ")}.`
      : "",
    breakdown,
    citations: products.map((p) => ({
      type: "product",
      source: `product_db #${p.id}`,
      title: p.name,
      snippet: `${formatVnd(p.price)} · Tồn kho: ${p.stockQuantity}`,
      productId: p.id,
    })),
    mode: "rag-retrieval",
    model: "rule-based-rag-spec",
  };
}

export async function runRagCompare(
  productIds: number[],
  priority = "Cân bằng hiệu năng và giá"
): Promise<AiCompareResponse> {
  const start = Date.now();
  const products = await fetchProductsByIds(productIds);
  if (products.length < 2) {
    return {
      summary: "Vui lòng chọn ít nhất 2 sản phẩm để AI phân tích so sánh.",
      recommendedProductId: null,
      recommendedProductName: null,
      reason: "",
      breakdown: [],
      citations: [],
      mode: "rag-retrieval",
      model: "hybrid-lexical-rag",
      latencyMs: Date.now() - start,
    };
  }

  const { model, enabled } = getGeminiConfig();

  if (enabled) {
    const context = products
      .map(
        (p) =>
          `ID=${p.id} | Tên: ${p.name} | Danh mục: ${p.category?.name || ""} | Giá: ${formatVnd(p.price)} | Tồn kho: ${p.stockQuantity} | Mô tả: ${(p.description || "").slice(0, 420)}`
      )
      .join("\n");

    const systemInstruction = `Bạn là chuyên gia tư vấn phần cứng TECHGEAR. Chỉ dựa vào thông số sản phẩm thật được cung cấp (tuyệt đối không bịa thông số hay giá).
Hãy phân tích so sánh các sản phẩm theo tiêu chí ưu tiên của khách và trả về ĐÚNG JSON sau:
{
  "summary": "Nhận định tổng quan 1-2 câu bằng tiếng Việt",
  "recommendedProductId": number,
  "recommendedProductName": "Tên máy nên chọn",
  "reason": "Lý do chọn ngắn gọn, thuyết phục",
  "breakdown": [
    {
      "productId": number,
      "productName": "Tên sản phẩm",
      "score": 85,
      "pros": ["Ưu điểm 1", "Ưu điểm 2"],
      "cons": ["Nhược điểm 1"],
      "bestFor": "Phù hợp nhất cho ai"
    }
  ]
}`;

    const aiCall = await callGeminiJson<Partial<AiCompareResponse>>(
      systemInstruction,
      `[TIÊU CHÍ ƯU TIÊN]\n${priority}\n\n[DANH SÁCH SẢN PHẨM TỪ DB]\n${context}`
    );
    const aiRes = aiCall?.data;

    if (aiCall && aiRes?.summary && Array.isArray(aiRes.breakdown) && aiRes.breakdown.length > 0) {
      return {
        summary: aiRes.summary,
        recommendedProductId: aiRes.recommendedProductId ?? products[0].id,
        recommendedProductName: aiRes.recommendedProductName ?? products[0].name,
        reason: aiRes.reason || "",
        breakdown: aiRes.breakdown,
        citations: products.map((p) => ({
          type: "product",
          source: `product_db #${p.id}`,
          title: p.name,
          snippet: `${formatVnd(p.price)} · Tồn kho: ${p.stockQuantity}`,
          productId: p.id,
        })),
        mode: "gemini-rag",
        model: aiCall.usedModel,
        latencyMs: Date.now() - start,
      };
    }
  }

  const fallback = buildFallbackComparison(products, priority);
  return { ...fallback, latencyMs: Date.now() - start };
}

export async function runSemanticSearch(
  query: string,
  limit = 10
): Promise<AiSearchResponse> {
  const start = Date.now();
  const intent = parseQueryIntent(query);
  const normQuery = normalizeVietnamese(query);
  const tokens = tokenize(query);
  const catalog = await loadCatalogIndex();

  let scored = catalog
    .map((item) => scoreProduct(item, intent, normQuery, tokens))
    .filter((s) => s.score > 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 24);

  const { model, enabled } = getGeminiConfig();
  let mode: "gemini-rag" | "rag-retrieval" = "rag-retrieval";
  if (enabled && scored.length > 1) {
    const before = scored.map((s) => s.item.raw.id).join(",");
    scored = await tryGeminiSemanticRerank(query, scored);
    const after = scored.map((s) => s.item.raw.id).join(",");
    if (before !== after || enabled) {
      mode = "gemini-rag";
    }
  }

  const parts: string[] = [];
  if (intent.categoryHints.length > 0) parts.push(`Ngành hàng: ${intent.categoryHints.join(", ")}`);
  if (intent.minPrice !== undefined && intent.maxPrice !== undefined) {
    parts.push(`Giá: ${formatVnd(intent.minPrice)} – ${formatVnd(intent.maxPrice)}`);
  } else if (intent.maxPrice !== undefined) {
    parts.push(`Ngân sách ≤ ${formatVnd(intent.maxPrice)}`);
  } else if (intent.minPrice !== undefined) {
    parts.push(`Ngân sách ≥ ${formatVnd(intent.minPrice)}`);
  }
  if (intent.specHints.length > 0) parts.push(`Cấu hình: ${intent.specHints.join(", ")}`);
  if (intent.useCases.length > 0) parts.push(`Nhu cầu: ${intent.useCases.join(", ")}`);

  const interpretation =
    parts.length > 0
      ? `AI hiểu ý định tìm kiếm — ${parts.join(" · ")}`
      : `Tìm kiếm ngữ nghĩa cho "${query}" trên ${catalog.length} sản phẩm thật`;

  const topResults = scored
    .slice(0, Math.min(20, Math.max(1, limit)))
    .map((s) =>
      toProductCard(
        s.item.raw,
        s.reasons.join(" · ") || "Độ liên quan ngữ nghĩa cao",
        s.score
      )
    );

  return {
    query,
    interpretation,
    intent,
    results: topResults,
    totalMatched: scored.length,
    mode,
    model: mode === "gemini-rag" ? `text-embedding-004 + ${model}` : "hybrid-lexical-rag",
    latencyMs: Date.now() - start,
    catalogCount: catalog.length,
  };
}
