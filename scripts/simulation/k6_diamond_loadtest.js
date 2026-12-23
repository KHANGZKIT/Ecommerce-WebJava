import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// ==============================================================================
// TECHGEAR Microservices — k6 Load Test (4 Diamond Vertices Simulation)
// Usage:
//   k6 run -e BASE_URL=http://20.247.122.104:8080 scripts/simulation/k6_diamond_loadtest.js
//   k6 run -e BASE_URL=http://localhost:8080 scripts/simulation/k6_diamond_loadtest.js
// ==============================================================================

const BASE_URL = __ENV.BASE_URL || 'http://20.247.122.104:8080';

const errorRate = new Rate('techgear_errors');
const catalogLatency = new Trend('techgear_catalog_latency_ms');
const searchLatency = new Trend('techgear_search_latency_ms');

export const options = {
  stages: [
    { duration: '15s', target: 10 }, // Ramp up: Low load (10 VU)
    { duration: '25s', target: 30 }, // Sustained load (30 VU)
    { duration: '20s', target: 60 }, // Peak load / Scalability test (60 VU)
    { duration: '10s', target: 0 },  // Cool down
  ],
  thresholds: {
    http_req_duration: ['p(95)<1500'],
    techgear_errors: ['rate<0.05'],
  },
};

export default function () {
  // 1. Catalog browse (Performance + Redis cache efficiency)
  const r1 = http.get(`${BASE_URL}/api/v1/products?page=0&size=20`);
  catalogLatency.add(r1.timings.duration);
  const ok1 = check(r1, {
    'products status 200 or 429 (rate-limit)': (r) => r.status === 200 || r.status === 429,
  });
  errorRate.add(!ok1);

  // 2. Category list
  const r2 = http.get(`${BASE_URL}/api/v1/categories`);
  check(r2, { 'categories ok': (r) => r.status === 200 || r.status === 429 });

  // 3. Keyword search
  const r3 = http.get(`${BASE_URL}/api/v1/products/search?keyword=laptop&page=0&size=10`);
  searchLatency.add(r3.timings.duration);
  check(r3, { 'search ok': (r) => r.status === 200 || r.status === 429 });

  // 4. Health probe (Availability)
  const r4 = http.get(`${BASE_URL}/actuator/health`);
  check(r4, { 'gateway health UP': (r) => r.status === 200 });

  sleep(0.5);
}
