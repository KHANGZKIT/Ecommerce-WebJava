import { NextRequest, NextResponse } from "next/server";
import { checkAiRateLimit, runSemanticSearch } from "@/lib/ai/ragEngine";
import { AiSearchRequest } from "@/lib/ai/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local";

  if (!checkAiRateLimit(ip, 30)) {
    return NextResponse.json(
      { error: "Bạn thao tác quá nhanh, vui lòng thử lại sau 1 phút." },
      { status: 429 }
    );
  }

  let body: AiSearchRequest;
  try {
    body = (await req.json()) as AiSearchRequest;
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không hợp lệ." }, { status: 400 });
  }

  const query = (body?.query || "").trim();
  if (!query) {
    return NextResponse.json({ error: "Vui lòng nhập nhu cầu tìm kiếm." }, { status: 400 });
  }

  try {
    const result = await runSemanticSearch(query.slice(0, 240), body.limit ?? 10);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    console.error("[AI Semantic Search error]", err);
    return NextResponse.json(
      { error: "Tìm kiếm ngữ nghĩa tạm gián đoạn." },
      { status: 500 }
    );
  }
}
