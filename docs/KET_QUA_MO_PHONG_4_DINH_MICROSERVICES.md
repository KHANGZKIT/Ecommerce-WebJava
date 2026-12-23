# Kết Quả Mô Phỏng Thực Tế — 4 Đỉnh Hình Thoi Microservices (TECHGEAR)

- **Thời điểm đo:** `2026-12-23T16:03:09.913Z`
- **Chế độ đo:** `vercel-production-frontend` (Vercel Production `https://techgear-ecommerce-five.vercel.app` — lưu ý bật Azure VM để đo thêm `/api/v1/*` trực tiếp)

## Đỉnh 1: Hiệu năng (Performance — Latency & Throughput)

| Kịch bản | Request | Conc. | RPS | Avg (ms) | p50 (ms) | p95 (ms) | p99 (ms) | Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| GET / (Storefront SSR) | 12 | 3 | **0.26** | 11267.2 | 11273.9 | **11954.7** | 11954.7 | `{"200":11,"ERR":1}` |
| GET /shop (Catalog UI) | 12 | 3 | **9.43** | 255.7 | 48.9 | **639.2** | 639.2 | `{"200":12}` |
| GET /compare (Compare UI) | 12 | 3 | **8.99** | 257 | 56.7 | **633.8** | 633.8 | `{"200":12}` |
| POST /api/ai/chat (AI + RAG Live) | 4 | 1 | **0.19** | 5262.7 | 4863.3 | **7013.2** | 7013.2 | `{"200":4}` |

## Đỉnh 2: Khả năng mở rộng (Scalability — Tăng tải 10 → 30 → 60 VU)

| Mức tải | Request | Conc. | Thời gian (s) | RPS | p50 (ms) | p95 (ms) | Khả dụng (%) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Ramp Level 1 (10 VU) | 20 | 10 | 0.69 | **29.05** | 131.7 | **412.4** | 100% |
| Ramp Level 2 (30 VU) | 60 | 30 | 10.49 | **5.72** | 144.1 | **1028.8** | 98.33% |
| Ramp Level 3 (60 VU) | 90 | 60 | 7.46 | **12.06** | 217.1 | **2852.4** | 100% |

## Đỉnh 3: Tính sẵn sàng & Chịu lỗi (Availability & Resilience)

- **Health probe:** HTTP `200` (506.4 ms)
- **Tổng request thực thi:** **210**
- **Số lỗi 5xx / timeout:** **2**
- **Số request được bảo vệ bởi Rate Limiter (HTTP 429):** **0**
- **Tỷ lệ sẵn sàng tổng thể:** **99.05%**

## Đỉnh 4: Tính nhất quán & Bảo mật biên (Consistency & Integrity)

| Kiểm tra | Kỳ vọng | Thực tế | Kết quả |
| :--- | :--- | :--- | :---: |
| Input validation POST /api/ai/chat (message rỗng) | 400 Bad Request | `HTTP 400` | ✅ ĐẠT |
| Business guard POST /api/ai/compare (< 2 sản phẩm) | 400 Bad Request | `HTTP 400` | ✅ ĐẠT |
| Xử lý route không tồn tại trên Storefront | 404 Not Found | `HTTP 404` | ✅ ĐẠT |

> Ghi chú: Khi chạy trên Azure VM đã Start + có Prometheus (`9090`), script tự động thu thêm snapshot `up` từ cả 5 microservices và đo trực tiếp các endpoint `/api/v1/*`.