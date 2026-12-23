import React from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { CompareProvider } from "@/components/catalog/CompareContext";
import { CompareTray } from "@/components/catalog/CompareTray";
import { AiAssistantWidget } from "@/components/ai/AiAssistantWidget";

export function CustomerShell({
  children,
  className = "",
  fullWidth = false,
}: {
  children: React.ReactNode;
  className?: string;
  fullWidth?: boolean;
}) {
  return (
    <CompareProvider>
      <div className="min-h-screen flex flex-col bg-[var(--canvas)] text-[var(--ink)]">
        <Header />
        <main
          className={`flex-1 w-full ${
            fullWidth ? "" : "tg-container py-6 sm:py-8"
          } ${className}`}
        >
          {children}
        </main>
        <CompareTray />
        <AiAssistantWidget />
        <Footer />
      </div>
    </CompareProvider>
  );
}
