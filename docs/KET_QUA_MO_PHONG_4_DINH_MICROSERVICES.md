# Kết Quả Mô Phỏng Thực Tế — 4 Đỉnh Hình Thoi Microservices (TECHGEAR)

- **Thời điểm đo:** `2026-12-23T16:11:10.035Z`
- **Chế độ đo:** `azure-direct-gateway` (Azure Backend `http://20.247.122.104:8080` đang online)

## Đỉnh 1: Hiệu năng (Performance — Latency & Throughput)

| Kịch bản | Request | Conc. | RPS | Avg (ms) | p50 (ms) | p95 (ms) | p99 (ms) | Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| GET /api/v1/products (Catalog) | 30 | 5 | **40.33** | 119.1 | 97.4 | **257.5** | 270.1 | `{"200":30}` |
| GET /api/v1/categories | 30 | 5 | **62.97** | 78.9 | 76.7 | **104.7** | 111.4 | `{"200":29,"429":1}` |
| GET /api/v1/products/search?keyword=laptop | 20 | 4 | **79.53** | 46.7 | 43.1 | **57.1** | 69.5 | `{"429":20}` |
| POST /api/ai/chat (AI + RAG Live) | 4 | 1 | **0.16** | 4380 | 3011.5 | **7385.1** | 7385.1 | `{"200":3,"ERR":1}` |

## Đỉnh 2: Khả năng mở rộng (Scalability — Tăng tải 10 → 30 → 60 VU)

| Mức tải | Request | Conc. | Thời gian (s) | RPS | p50 (ms) | p95 (ms) | Khả dụng (%) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Ramp Level 1 (10 VU) | 20 | 10 | 0.4 | **49.67** | 160.3 | **266.9** | 100% |
| Ramp Level 2 (30 VU) | 60 | 30 | 0.31 | **196.47** | 135.4 | **290.1** | 100% |
| Ramp Level 3 (60 VU) | 90 | 60 | 0.25 | **361.8** | 121 | **222.4** | 100% |

## Đỉnh 3: Tính sẵn sàng & Chịu lỗi (Availability & Resilience)

- **Health probe:** HTTP `200` (42.7 ms)
- **Tổng request thực thi:** **254**
- **Số lỗi 5xx / timeout:** **1**
- **Số request được bảo vệ bởi Rate Limiter (HTTP 429):** **151**
- **Tỷ lệ sẵn sàng tổng thể:** **99.61%**

## Đỉnh 4: Tính nhất quán & Bảo mật biên (Consistency & Integrity)

| Kiểm tra | Kỳ vọng | Thực tế | Kết quả |
| :--- | :--- | :--- | :---: |
| RBAC/JWT bảo vệ GET /api/v1/orders (không token) | 401 Unauthorized | `HTTP 401` | ✅ ĐẠT |
| Idempotency / Auth guard trên POST /api/v1/orders/checkout | 400 hoặc 401 | `HTTP 401` | ✅ ĐẠT |
| Toàn vẹn dữ liệu GET /api/v1/products/99999999 (không tồn tại) | 404 Not Found | `HTTP 404` | ✅ ĐẠT |

> Ghi chú: Khi chạy trên Azure VM đã Start + có Prometheus (`9090`), script tự động thu thêm snapshot `up` từ cả 5 microservices và đo trực tiếp các endpoint `/api/v1/*`.