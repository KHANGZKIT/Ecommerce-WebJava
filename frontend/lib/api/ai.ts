import {
  AiChatRequest,
  AiChatResponse,
  AiCompareRequest,
  AiCompareResponse,
  AiSearchRequest,
  AiSearchResponse,
} from "@/lib/ai/types";

export async function sendAiChatApi(req: AiChatRequest): Promise<AiChatResponse> {
  const res = await fetch("/api/ai/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Không thể kết nối trợ lý AI.");
  }
  return res.json();
}

export async function analyzeAiCompareApi(req: AiCompareRequest): Promise<AiCompareResponse> {
  const res = await fetch("/api/ai/compare", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Không thể phân tích so sánh.");
  }
  return res.json();
}

export async function semanticAiSearchApi(req: AiSearchRequest): Promise<AiSearchResponse> {
  const res = await fetch("/api/ai/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Không thể tìm kiếm ngữ nghĩa.");
  }
  return res.json();
}
