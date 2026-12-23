"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  X,
  Send,
  Loader2,
  FileText,
  Database,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";
import { sendAiChatApi } from "@/lib/api/ai";
import { AiCitation, AiProductCard } from "@/lib/ai/types";

interface UiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  products?: AiProductCard[];
  citations?: AiCitation[];
  mode?: "gemini-rag" | "rag-retrieval";
  model?: string;
  latencyMs?: number;
  metaText?: string;
  isError?: boolean;
}

const QUICK_PROMPTS = [
  "Laptop sinh viên IT dưới 25tr",
  "Màn hình 2K 200Hz+ chơi FPS",
  "Chính sách bảo hành & đổi trả",
  "Địa chỉ showroom & giao hàng 2H",
];

function formatVnd(price: number): string {
  return `${new Intl.NumberFormat("vi-VN").format(Math.round(price))}₫`;
}

function renderRichText(text: string) {
  const lines = text.split("\n");
  return lines.map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <p key={i} className={i > 0 ? "mt-1.5" : ""}>
        {parts.map((part, j) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={j} className="font-bold text-[#1A1A1A]">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith("*(") && part.endsWith(")*")) {
            return (
              <em key={j} className="text-[11px] text-[#737373] not-italic block mt-1">
                {part.slice(2, -2)}
              </em>
            );
          }
          return <React.Fragment key={j}>{part}</React.Fragment>;
        })}
      </p>
    );
  });
}

const WELCOME_MSG: UiMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Xin chào! Mình là **Trợ lý AI TECHGEAR (RAG)** — tra cứu trực tiếp trên **CSDL sản phẩm thật** và **tài liệu chính sách bảo hành / giao hàng**.\nBạn đang tìm cấu hình, ngân sách hay chính sách nào?",
};

export function AiAssistantWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<UiMessage[]>([WELCOME_MSG]);
  const [expandedCitations, setExpandedCitations] = useState<Record<string, boolean>>({});
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const productMatch = pathname?.match(/^\/products\/(\d+)/);
  const productContextId = productMatch ? Number(productMatch[1]) : undefined;

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [open, messages.length, loading]);

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    const userMsg: UiMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg]
      .filter((m) => m.id !== "welcome" && !m.isError)
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const data = await sendAiChatApi({
        message: trimmed,
        history: nextHistory,
        productContextId,
      });

      const assistantMsg: UiMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: data.answer,
        products: data.recommendedProducts,
        citations: data.citations,
        mode: data.mode,
        model: data.model,
        latencyMs: data.latencyMs,
        metaText: `${data.catalogCount} SP · ${data.policyChunksScanned} mục CS · ${data.latencyMs}ms`,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content:
            err instanceof Error
              ? err.message
              : "Không thể kết nối máy chủ AI lúc này.",
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([WELCOME_MSG]);
    setExpandedCitations({});
  };

  const toggleCitation = (msgId: string) => {
    setExpandedCitations((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  return (
    <>
      {/* Floating Trigger Button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Mở trợ lý AI tư vấn TECHGEAR"
          className="fixed bottom-5 right-5 z-50 h-12 px-4 rounded-[8px] bg-[#0A0A0A] hover:bg-[#1C1C1C] text-white border border-[#C10007] shadow-[0_12px_30px_rgba(0,0,0,0.32)] flex items-center gap-2.5 cursor-pointer transition-all group"
        >
          <span className="w-7 h-7 rounded-[6px] bg-[#C10007] flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4 text-white" />
          </span>
          <div className="hidden sm:flex flex-col items-start leading-tight text-left">
            <span className="text-[12px] font-extrabold tracking-tight flex items-center gap-1">
              TECHGEAR AI
              <span className="px-1 py-[1px] rounded-[3px] bg-[#FFD500] text-[#0A0A0A] text-[9px] font-black">
                RAG
              </span>
            </span>
            <span className="text-[10px] text-white/70 font-medium">
              Tư vấn cấu hình &amp; chính sách
            </span>
          </div>
        </button>
      )}

      {/* Docked Chat Panel */}
      {open && (
        <section
          aria-label="Trợ lý AI RAG TECHGEAR"
          className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[410px] h-[min(620px,calc(100vh-5.5rem))] bg-white border border-[#D4D4D4] rounded-[8px] shadow-[0_20px_55px_rgba(0,0,0,0.28)] flex flex-col overflow-hidden"
        >
          {/* Crisp TechGear Dark Header */}
          <header className="bg-[#0A0A0A] text-white px-4 py-3 flex items-center justify-between border-b-2 border-[#C10007] shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-[6px] bg-[#C10007] flex items-center justify-center shrink-0">
                <Bot className="w-4.5 h-4.5 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-[13px] font-extrabold tracking-tight truncate">
                    Trợ lý AI TECHGEAR
                  </h2>
                  <span className="px-1.5 py-[1px] rounded-[3px] bg-[#FFD500] text-[#0A0A0A] text-[9px] font-black uppercase">
                    RAG
                  </span>
                </div>
                <p className="text-[10.5px] text-white/70 truncate">
                  {productContextId
                    ? `Đang hỗ trợ sản phẩm #${productContextId}`
                    : "Truy xuất thật từ kho hàng & chính sách"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                title="Làm mới hội thoại"
                aria-label="Làm mới hội thoại"
                className="w-7 h-7 rounded-[4px] hover:bg-white/15 flex items-center justify-center text-white/80 hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Đóng trợ lý AI"
                aria-label="Đóng trợ lý AI"
                className="w-7 h-7 rounded-[4px] hover:bg-[#C10007] flex items-center justify-center text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </header>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 bg-[#F7F7F7]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[92%] rounded-[8px] px-3 py-2.5 text-[12.5px] leading-[1.48] ${
                    msg.role === "user"
                      ? "bg-[#C10007] text-white font-medium"
                      : msg.isError
                      ? "bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C]"
                      : "bg-white border border-[#E5E5E5] text-[#262626]"
                  }`}
                >
                  {msg.role === "user" ? msg.content : renderRichText(msg.content)}

                  {/* Honest RAG Engine Metadata */}
                  {msg.role === "assistant" && msg.metaText && (
                    <div className="mt-2 pt-1.5 border-t border-[#F0F0F0] flex items-center justify-between gap-2 text-[10px] text-[#737373]">
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <Sparkles className="w-2.5 h-2.5 text-[#C10007]" />
                        {msg.mode === "gemini-rag" ? "Gemini RAG" : "RAG Truy xuất"}
                      </span>
                      <span className="tabular-nums">{msg.metaText}</span>
                    </div>
                  )}
                </div>

                {/* Inline Real Product Cards */}
                {msg.products && msg.products.length > 0 && (
                  <div className="mt-2 w-full space-y-1.5">
                    {msg.products.map((prod) => (
                      <Link
                        key={prod.id}
                        href={`/products/${prod.id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2.5 p-2 rounded-[6px] bg-white border border-[#E5E5E5] hover:border-[#C10007] transition-colors group"
                      >
                        <div className="w-12 h-12 rounded-[4px] bg-[#FAFAFA] border border-[#F0F0F0] p-1 flex items-center justify-center shrink-0 overflow-hidden">
                          {prod.imageUrl ? (
                            <img
                              src={prod.imageUrl}
                              alt={prod.name}
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <Database className="w-4 h-4 text-[#A3A3A3]" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[11.5px] font-bold text-[#1A1A1A] group-hover:text-[#C10007] line-clamp-1">
                            {prod.name}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[12px] font-extrabold text-[#C10007] tabular-nums">
                              {formatVnd(prod.price)}
                            </span>
                            <span
                              className={`text-[10px] font-semibold ${
                                prod.stockQuantity > 0
                                  ? "text-emerald-700"
                                  : "text-[#8C8C8C]"
                              }`}
                            >
                              {prod.stockQuantity > 0
                                ? `Còn ${prod.stockQuantity}`
                                : "Hết hàng"}
                            </span>
                          </div>
                          {prod.reason && (
                            <p className="text-[10px] text-[#666666] truncate mt-0.5">
                              {prod.reason}
                            </p>
                          )}
                        </div>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#8C8C8C] group-hover:text-[#C10007] shrink-0" />
                      </Link>
                    ))}
                  </div>
                )}

                {/* Collapsible RAG Citations */}
                {msg.citations && msg.citations.length > 0 && (
                  <div className="mt-1.5 w-full">
                    <button
                      type="button"
                      onClick={() => toggleCitation(msg.id)}
                      className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#155DFC] hover:underline cursor-pointer"
                    >
                      <FileText className="w-3 h-3" />
                      <span>Nguồn trích dẫn RAG ({msg.citations.length})</span>
                      {expandedCitations[msg.id] ? (
                        <ChevronUp className="w-3 h-3" />
                      ) : (
                        <ChevronDown className="w-3 h-3" />
                      )}
                    </button>

                    {expandedCitations[msg.id] && (
                      <div className="mt-1 rounded-[6px] bg-white border border-[#E5E5E5] p-2 space-y-1.5">
                        {msg.citations.map((cit, idx) => (
                          <div
                            key={`${cit.source}-${idx}`}
                            className="text-[10.5px] leading-snug border-b last:border-b-0 border-[#F0F0F0] pb-1 last:pb-0"
                          >
                            <div className="flex items-center gap-1.5 font-bold text-[#262626]">
                              {cit.type === "policy" ? (
                                <FileText className="w-3 h-3 text-[#C10007] shrink-0" />
                              ) : (
                                <Database className="w-3 h-3 text-[#155DFC] shrink-0" />
                              )}
                              <span className="truncate">{cit.title}</span>
                            </div>
                            <div className="text-[9.5px] text-[#737373] font-mono mt-0.5 truncate">
                              {cit.source}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-start">
                <div className="rounded-[8px] bg-white border border-[#E5E5E5] px-3 py-2 text-[12px] text-[#525252] inline-flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C10007]" />
                  <span>Đang truy xuất RAG &amp; tổng hợp câu trả lời...</span>
                </div>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Quick Suggestion Chips */}
          {messages.length <= 2 && (
            <div className="px-3 py-2 bg-white border-t border-[#F0F0F0] flex flex-wrap gap-1.5 shrink-0">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={loading}
                  onClick={() => sendMessage(q)}
                  className="text-[10.5px] font-semibold px-2.5 py-1 rounded-[4px] bg-[#F5F5F5] hover:bg-[#FEF2F2] text-[#262626] hover:text-[#C10007] border border-[#E5E5E5] hover:border-[#FECACA] cursor-pointer transition-colors disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-2.5 bg-white border-t border-[#E5E5E5] flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi cấu hình, ngân sách, bảo hành..."
              disabled={loading}
              maxLength={500}
              className="flex-1 h-9 px-3 rounded-[6px] bg-[#F5F5F5] focus:bg-white border border-[#D9D9D9] focus:border-[#C10007] text-[12.5px] text-[#1A1A1A] placeholder:text-[#8C8C8C] outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Gửi câu hỏi"
              className="w-9 h-9 rounded-[6px] bg-[#C10007] hover:bg-[#9F0712] text-white flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40 transition-colors"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </form>
        </section>
      )}
    </>
  );
}
