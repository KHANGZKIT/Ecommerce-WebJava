import { NextRequest, NextResponse } from "next/server";
import { checkAiRateLimit, runRagCompare } from "@/lib/ai/ragEngine";
import { AiCompareRequest } from "@/lib/ai/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local";

  if (!checkAiRateLimit(ip, 20)) {
    return NextResponse.json(
      { error: "Bạn thao tác quá nhanh, vui lòng thử lại sau 1 phút." },
      { status: 429 }
    );
  }

  let body: AiCompareRequest;
  try {
    body = (await req.json()) as AiCompareRequest;
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không hợp lệ." }, { status: 400 });
  }

  const productIds = Array.isArray(body?.productIds)
    ? body.productIds.map(Number).filter((id) => Number.isFinite(id) && id > 0)
    : [];

  if (productIds.length < 2) {
    return NextResponse.json(
      { error: "Vui lòng chọn ít nhất 2 sản phẩm để AI phân tích." },
      { status: 400 }
    );
  }

  try {
    const result = await runRagCompare(
      productIds.slice(0, 3),
      typeof body.priority === "string" ? body.priority.slice(0, 120) : undefined
    );
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    console.error("[AI Compare RAG error]", err);
    return NextResponse.json(
      { error: "Không thể phân tích so sánh lúc này." },
      { status: 500 }
    );
  }
}
