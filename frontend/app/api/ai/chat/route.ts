import { NextRequest, NextResponse } from "next/server";
import { checkAiRateLimit, runRagChat } from "@/lib/ai/ragEngine";
import { AiChatRequest } from "@/lib/ai/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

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

  let body: AiChatRequest;
  try {
    body = (await req.json()) as AiChatRequest;
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không hợp lệ." }, { status: 400 });
  }

  const message = (body?.message || "").trim();
  if (!message) {
    return NextResponse.json({ error: "Vui lòng nhập câu hỏi." }, { status: 400 });
  }
  if (message.length > 500) {
    return NextResponse.json(
      { error: "Câu hỏi quá dài (tối đa 500 ký tự)." },
      { status: 400 }
    );
  }

  try {
    const result = await runRagChat(
      message,
      Array.isArray(body.history) ? body.history.slice(-6) : [],
      typeof body.productContextId === "number" ? body.productContextId : undefined
    );
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    console.error("[AI Chat RAG error]", err);
    return NextResponse.json(
      { error: "Hệ thống tư vấn AI tạm gián đoạn, vui lòng thử lại." },
      { status: 500 }
    );
  }
}
