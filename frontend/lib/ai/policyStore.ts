import fs from "fs";
import path from "path";
import { PolicyChunk } from "./types";

const POLICY_FILES = [
  "bao-hanh-doi-tra.md",
  "giao-hang-showroom.md",
  "thanh-toan-tra-gop.md",
  "build-pc-tu-van.md",
] as const;

let cachedChunks: PolicyChunk[] | null = null;

export function normalizeVietnamese(input: string): string {
  return (input || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9\s./-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseMarkdownIntoChunks(fileName: string, raw: string): PolicyChunk[] {
  const lines = raw.split(/\r?\n/);
  let docTitle = fileName.replace(/\.md$/i, "");
  let currentSection = "Tổng quan";
  let buffer: string[] = [];
  const chunks: PolicyChunk[] = [];

  const flush = () => {
    const content = buffer.join("\n").trim();
    if (!content) return;
    chunks.push({
      id: `${fileName}#${chunks.length + 1}`,
      sourceFile: `content/policies/${fileName}`,
      docTitle,
      sectionTitle: currentSection,
      content,
      normalizedText: normalizeVietnamese(`${docTitle} ${currentSection} ${content}`),
    });
    buffer = [];
  };

  for (const line of lines) {
    const h1 = line.match(/^#\s+(.+)$/);
    if (h1) {
      flush();
      docTitle = h1[1].trim();
      continue;
    }
    const h2 = line.match(/^##\s+(.+)$/);
    if (h2) {
      flush();
      currentSection = h2[1].trim();
      continue;
    }
    if (line.trim().length > 0) {
      buffer.push(line.trim());
    }
  }
  flush();

  return chunks;
}

export function loadPolicyChunks(): PolicyChunk[] {
  if (cachedChunks && cachedChunks.length > 0) {
    return cachedChunks;
  }

  const allChunks: PolicyChunk[] = [];
  for (const file of POLICY_FILES) {
    try {
      const filePath = path.join(/*turbopackIgnore: true*/ process.cwd(), "content", "policies", file);
      const content = fs.readFileSync(/*turbopackIgnore: true*/ filePath, "utf-8");
      allChunks.push(...parseMarkdownIntoChunks(file, content));
    } catch {
      // Ignore unreadable doc gracefully
    }
  }

  cachedChunks = allChunks;
  return allChunks;
}
