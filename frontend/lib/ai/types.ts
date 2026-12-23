export interface AiProductCard {
  id: number;
  name: string;
  price: number;
  stockQuantity: number;
  imageUrl?: string | null;
  categoryName?: string;
  sku?: string;
  reason?: string;
  score?: number;
}

export interface AiCitation {
  type: "policy" | "product";
  source: string;
  title: string;
  snippet?: string;
  productId?: number;
}

export interface AiQueryIntent {
  minPrice?: number;
  maxPrice?: number;
  categoryHints: string[];
  specHints: string[];
  useCases: string[];
  isPolicyQuery: boolean;
}

export interface AiChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AiChatRequest {
  message: string;
  history?: AiChatMessage[];
  productContextId?: number;
}

export interface AiChatResponse {
  answer: string;
  recommendedProducts: AiProductCard[];
  citations: AiCitation[];
  intent: AiQueryIntent;
  mode: "gemini-rag" | "rag-retrieval";
  model: string;
  latencyMs: number;
  catalogCount: number;
  policyChunksScanned: number;
}

export interface AiCompareRequest {
  productIds: number[];
  priority?: string;
}

export interface AiCompareProductBreakdown {
  productId: number;
  productName: string;
  score: number;
  pros: string[];
  cons: string[];
  bestFor: string;
}

export interface AiCompareResponse {
  summary: string;
  recommendedProductId: number | null;
  recommendedProductName: string | null;
  reason: string;
  breakdown: AiCompareProductBreakdown[];
  citations: AiCitation[];
  mode: "gemini-rag" | "rag-retrieval";
  model: string;
  latencyMs: number;
}

export interface AiSearchRequest {
  query: string;
  limit?: number;
}

export interface AiSearchResponse {
  query: string;
  interpretation: string;
  intent: AiQueryIntent;
  results: AiProductCard[];
  totalMatched: number;
  mode: "gemini-rag" | "rag-retrieval";
  model: string;
  latencyMs: number;
  catalogCount: number;
}

export interface PolicyChunk {
  id: string;
  sourceFile: string;
  docTitle: string;
  sectionTitle: string;
  content: string;
  normalizedText: string;
}
