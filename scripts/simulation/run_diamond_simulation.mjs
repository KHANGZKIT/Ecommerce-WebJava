#!/usr/bin/env node
/**
 * TECHGEAR Microservices — Zero-Dependency 4-Diamond Simulation Runner
 * Measures REAL metrics across the 4 quality vertices of Microservices:
 *   1. Performance (Latency p50/p95/p99, avg, Throughput RPS)
 *   2. Scalability (Stepped concurrency ramp: 10 -> 30 -> 60 concurrent requests)
 *   3. Availability & Resilience (Health, Error Rate, Rate Limit 429, AI/RAG fallback)
 *   4. Consistency & Security Boundary (Auth 401, Idempotency check, 404 integrity)
 *
 * Usage:
 *   node scripts/simulation/run_diamond_simulation.mjs
 *   BACKEND_URL=http://localhost:8080 node scripts/simulation/run_diamond_simulation.mjs
 */

import fs from "fs";
import path from "path";

const BACKEND_URL = (process.env.BACKEND_URL || "http://20.247.122.104:8080").replace(/\/+$/, "");
const FRONTEND_URL = (process.env.FRONTEND_URL || "https://techgear-ecommerce-five.vercel.app").replace(/\/+$/, "");
const PROM_URL = (process.env.PROM_URL || "http://20.247.122.104:9090").replace(/\/+$/, "");

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return Number(sorted[idx].toFixed(1));
}

function summarizeLatencies(samples) {
  const sorted = [...samples].sort((a, b) => a - b);
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  return {
    count: sorted.length,
    min: sorted.length ? Number(sorted[0].toFixed(1)) : 0,
    avg: sorted.length ? Number((sum / sorted.length).toFixed(1)) : 0,
    p50: percentile(sorted, 50),
    p95: percentile(sorted, 95),
    p99: percentile(sorted, 99),
    max: sorted.length ? Number(sorted[sorted.length - 1].toFixed(1)) : 0,
  };
}

async function timedFetch(url, options = {}, timeoutMs = 12000) {
  const t0 = performance.now();
  try {
    const res = await fetch(url, {
      ...options,
      signal: AbortSignal.timeout(timeoutMs),
    });
    await res.arrayBuffer();
    return { ok: true, status: res.status, ms: performance.now() - t0 };
  } catch (err) {
    return { ok: false, status: 0, ms: performance.now() - t0, error: err?.message || "timeout" };
  }
}

async function runWave(label, url, totalRequests, concurrency, options = {}) {
  const start = performance.now();
  const results = [];
  let cursor = 0;

  async function worker() {
    while (cursor < totalRequests) {
      cursor += 1;
      const r = await timedFetch(url, options);
      results.push(r);
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  const totalSec = Math.max(0.001, (performance.now() - start) / 1000);
  const statusCounts = {};
  for (const r of results) {
    const key = r.status === 0 ? "ERR" : String(r.status);
    statusCounts[key] = (statusCounts[key] || 0) + 1;
  }
  const latencies = results.filter((r) => r.status > 0).map((r) => r.ms);
  const ok200 = statusCounts["200"] || 0;
  const rate429 = statusCounts["429"] || 0;
  const err5xx = Object.entries(statusCounts)
    .filter(([k]) => k.startsWith("5") || k === "ERR")
    .reduce((sum, [, v]) => sum + v, 0);

  return {
    label,
    url,
    totalRequests,
    concurrency,
    durationSec: Number(totalSec.toFixed(2)),
    rps: Number((totalRequests / totalSec).toFixed(2)),
    ok200,
    rate429,
    err5xx,
    availabilityPct: Number((((totalRequests - err5xx) / totalRequests) * 100).toFixed(2)),
    statusCounts,
    latency: summarizeLatencies(latencies),
  };
}

async function tryCheckBackendUp() {
  const r = await timedFetch(`${BACKEND_URL}/api/v1/products?page=0&size=1`, {}, 5000);
  return { up: r.status === 200, status: r.status, ms: Number(r.ms.toFixed(1)) };
}

async function tryQueryPrometheus(expr) {
  try {
    const res = await fetch(`${PROM_URL}/api/v1/query?query=${encodeURIComponent(expr)}`, {
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function run() {
  const timestamp = new Date().toISOString();
  console.log(`\n=== TECHGEAR 4-Diamond Simulation @ ${timestamp} ===`);
  console.log(`BACKEND_URL  = ${BACKEND_URL}`);
  console.log(`FRONTEND_URL = ${FRONTEND_URL}`);

  const backendProbe = await tryCheckBackendUp();
  const targetBase = backendProbe.up ? BACKEND_URL : FRONTEND_URL;
  const targetMode = backendProbe.up ? "azure-direct-gateway" : "vercel-production-frontend";

  console.log(`Backend 8080 probe: ${backendProbe.up ? "UP" : "UNREACHABLE"} (${backendProbe.status}, ${backendProbe.ms}ms)`);
  console.log(`Active target mode: ${targetMode}\n`);

  const report = {
    timestamp,
    backendUrl: BACKEND_URL,
    frontendUrl: FRONTEND_URL,
    backendReachable: backendProbe.up,
    targetMode,
    diamond1_performance: [],
    diamond2_scalability: [],
    diamond3_availability_resilience: {},
    diamond4_consistency_security: [],
    prometheusSnapshot: null,
  };

  // --- DIAMOND 1: Performance (Single-endpoint baseline) ---
  if (backendProbe.up) {
    report.diamond1_performance.push(
      await runWave("GET /api/v1/products (Catalog)", `${BACKEND_URL}/api/v1/products?page=0&size=20`, 30, 5),
      await runWave("GET /api/v1/categories", `${BACKEND_URL}/api/v1/categories`, 30, 5),
      await runWave("GET /api/v1/products/search?keyword=laptop", `${BACKEND_URL}/api/v1/products/search?keyword=laptop&page=0&size=10`, 20, 4)
    );
  } else {
    report.diamond1_performance.push(
      await runWave("GET / (Storefront SSR)", `${FRONTEND_URL}/`, 12, 3),
      await runWave("GET /shop (Catalog UI)", `${FRONTEND_URL}/shop`, 12, 3),
      await runWave("GET /compare (Compare UI)", `${FRONTEND_URL}/compare`, 12, 3)
    );
  }

  // Always benchmark live AI/RAG endpoint (server-side policy + Gemini 3.5 Flash Lite)
  report.diamond1_performance.push(
    await runWave(
      "POST /api/ai/chat (AI + RAG Live)",
      `${FRONTEND_URL}/api/ai/chat`,
      4,
      1,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: "Chính sách đổi trả 30 ngày của TECHGEAR là gì?" }),
      }
    )
  );

  // --- DIAMOND 2: Scalability (Stepped concurrency ramp: 10 -> 30 -> 60) ---
  const rampUrl = backendProbe.up
    ? `${BACKEND_URL}/api/v1/products?page=0&size=20`
    : `${FRONTEND_URL}/shop`;

  report.diamond2_scalability.push(
    await runWave("Ramp Level 1 (10 VU)", rampUrl, 20, 10),
    await runWave("Ramp Level 2 (30 VU)", rampUrl, 60, 30),
    await runWave("Ramp Level 3 (60 VU)", rampUrl, 90, 60)
  );

  // --- DIAMOND 3: Availability & Resilience ---
  const healthProbe = await timedFetch(
    backendProbe.up ? `${BACKEND_URL}/actuator/health` : `${FRONTEND_URL}/icon.svg`,
    {},
    5000
  );
  const allWaves = [...report.diamond1_performance, ...report.diamond2_scalability];
  const totalReqs = allWaves.reduce((s, w) => s + w.totalRequests, 0);
  const totalErr5xx = allWaves.reduce((s, w) => s + w.err5xx, 0);
  const total429 = allWaves.reduce((s, w) => s + w.rate429, 0);

  report.diamond3_availability_resilience = {
    healthEndpointStatus: healthProbe.status,
    healthEndpointLatencyMs: Number(healthProbe.ms.toFixed(1)),
    totalRequestsExecuted: totalReqs,
    totalServerErrorsOrTimeouts: totalErr5xx,
    totalRateLimited429: total429,
    overallAvailabilityPct: Number((((totalReqs - totalErr5xx) / Math.max(1, totalReqs)) * 100).toFixed(2)),
    rateLimiterTriggered: total429 > 0,
  };

  // --- DIAMOND 4: Consistency, Auth Boundary & Integrity ---
  if (backendProbe.up) {
    const authTest = await timedFetch(`${BACKEND_URL}/api/v1/orders`, {}, 5000);
    const idempTest = await timedFetch(`${BACKEND_URL}/api/v1/orders/checkout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    }, 5000);
    const notFoundTest = await timedFetch(`${BACKEND_URL}/api/v1/products/99999999`, {}, 5000);
    report.diamond4_consistency_security = [
      {
        check: "RBAC/JWT bảo vệ GET /api/v1/orders (không token)",
        expected: "401 Unauthorized",
        actual: `HTTP ${authTest.status}`,
        passed: authTest.status === 401,
      },
      {
        check: "Idempotency / Auth guard trên POST /api/v1/orders/checkout",
        expected: "400 hoặc 401",
        actual: `HTTP ${idempTest.status}`,
        passed: idempTest.status === 400 || idempTest.status === 401,
      },
      {
        check: "Toàn vẹn dữ liệu GET /api/v1/products/99999999 (không tồn tại)",
        expected: "404 Not Found",
        actual: `HTTP ${notFoundTest.status}`,
        passed: notFoundTest.status === 404,
      },
    ];
  } else {
    const aiEmpty = await timedFetch(`${FRONTEND_URL}/api/ai/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: "" }),
    }, 6000);
    const compareGuard = await timedFetch(`${FRONTEND_URL}/api/ai/compare`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productIds: [1] }),
    }, 6000);
    const notFoundPage = await timedFetch(`${FRONTEND_URL}/nonexistent-route-check`, {}, 6000);
    report.diamond4_consistency_security = [
      {
        check: "Input validation POST /api/ai/chat (message rỗng)",
        expected: "400 Bad Request",
        actual: `HTTP ${aiEmpty.status}`,
        passed: aiEmpty.status === 400,
      },
      {
        check: "Business guard POST /api/ai/compare (< 2 sản phẩm)",
        expected: "400 Bad Request",
        actual: `HTTP ${compareGuard.status}`,
        passed: compareGuard.status === 400,
      },
      {
        check: "Xử lý route không tồn tại trên Storefront",
        expected: "404 Not Found",
        actual: `HTTP ${notFoundPage.status}`,
        passed: notFoundPage.status === 404,
      },
    ];
  }

  // Optional Prometheus metrics snapshot
  if (backendProbe.up) {
    const upQuery = await tryQueryPrometheus("up");
    if (upQuery?.status === "success") {
      report.prometheusSnapshot = upQuery.data?.result?.map((r) => ({
        job: r.metric?.job,
        service: r.metric?.service,
        value: r.value?.[1],
      }));
    }
  }

  // Save JSON & Markdown report
  const docsDir = path.join(process.cwd(), "docs");
  fs.mkdirSync(docsDir, { recursive: true });
  fs.writeFileSync(
    path.join(docsDir, "simulation_results_latest.json"),
    JSON.stringify(report, null, 2),
    "utf-8"
  );

  const md = [
    `# Kết Quả Mô Phỏng Thực Tế — 4 Đỉnh Hình Thoi Microservices (TECHGEAR)`,
    ``,
    `- **Thời điểm đo:** \`${timestamp}\``,
    `- **Chế độ đo:** \`${targetMode}\` (${backendProbe.up ? `Azure Backend \`${BACKEND_URL}\` đang online` : `Vercel Production \`${FRONTEND_URL}\` — lưu ý bật Azure VM để đo thêm \`/api/v1/*\` trực tiếp`})`,
    ``,
    `## Đỉnh 1: Hiệu năng (Performance — Latency & Throughput)`,
    ``,
    `| Kịch bản | Request | Conc. | RPS | Avg (ms) | p50 (ms) | p95 (ms) | p99 (ms) | Status |`,
    `| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |`,
    ...report.diamond1_performance.map(
      (w) =>
        `| ${w.label} | ${w.totalRequests} | ${w.concurrency} | **${w.rps}** | ${w.latency.avg} | ${w.latency.p50} | **${w.latency.p95}** | ${w.latency.p99} | \`${JSON.stringify(w.statusCounts)}\` |`
    ),
    ``,
    `## Đỉnh 2: Khả năng mở rộng (Scalability — Tăng tải 10 → 30 → 60 VU)`,
    ``,
    `| Mức tải | Request | Conc. | Thời gian (s) | RPS | p50 (ms) | p95 (ms) | Khả dụng (%) |`,
    `| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |`,
    ...report.diamond2_scalability.map(
      (w) =>
        `| ${w.label} | ${w.totalRequests} | ${w.concurrency} | ${w.durationSec} | **${w.rps}** | ${w.latency.p50} | **${w.latency.p95}** | ${w.availabilityPct}% |`
    ),
    ``,
    `## Đỉnh 3: Tính sẵn sàng & Chịu lỗi (Availability & Resilience)`,
    ``,
    `- **Health probe:** HTTP \`${report.diamond3_availability_resilience.healthEndpointStatus}\` (${report.diamond3_availability_resilience.healthEndpointLatencyMs} ms)`,
    `- **Tổng request thực thi:** **${report.diamond3_availability_resilience.totalRequestsExecuted}**`,
    `- **Số lỗi 5xx / timeout:** **${report.diamond3_availability_resilience.totalServerErrorsOrTimeouts}**`,
    `- **Số request được bảo vệ bởi Rate Limiter (HTTP 429):** **${report.diamond3_availability_resilience.totalRateLimited429}**`,
    `- **Tỷ lệ sẵn sàng tổng thể:** **${report.diamond3_availability_resilience.overallAvailabilityPct}%**`,
    ``,
    `## Đỉnh 4: Tính nhất quán & Bảo mật biên (Consistency & Integrity)`,
    ``,
    `| Kiểm tra | Kỳ vọng | Thực tế | Kết quả |`,
    `| :--- | :--- | :--- | :---: |`,
    ...report.diamond4_consistency_security.map(
      (c) => `| ${c.check} | ${c.expected} | \`${c.actual}\` | ${c.passed ? "✅ ĐẠT" : "❌ LỖI"} |`
    ),
    ``,
    `> Ghi chú: Khi chạy trên Azure VM đã Start + có Prometheus (\`9090\`), script tự động thu thêm snapshot \`up\` từ cả 5 microservices và đo trực tiếp các endpoint \`/api/v1/*\`.`,
  ].join("\n");

  fs.writeFileSync(
    path.join(docsDir, "KET_QUA_MO_PHONG_4_DINH_MICROSERVICES.md"),
    md,
    "utf-8"
  );

  console.log(md);
  console.log("\nSaved: docs/simulation_results_latest.json & docs/KET_QUA_MO_PHONG_4_DINH_MICROSERVICES.md");
}

run().catch((err) => {
  console.error("Simulation failed:", err);
  process.exit(1);
});
