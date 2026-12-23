# Kịch Bản Demo Cập Nhật Tự Động (CI/CD) & Giám Sát Live (Prometheus + Grafana)

> Phục vụ phần thi thực hành / bảo vệ trực tiếp môn **Lập trình Web bằng Java** (Nhóm 08 — TECHGEAR Microservices).

---

## 1. Cấu trúc hệ thống giám sát (Observability Stack)

| Thành phần | Cổng | Đường dẫn | Vai trò |
| :--- | :---: | :--- | :--- |
| **Spring Boot Actuator** | 8080 / 8081 / 8082 / 8084 / 8085 | `/actuator/health`, `/actuator/prometheus` | Xuất trạng thái sống/chết & metrics JVM/HTTP theo chuẩn Micrometer |
| **Prometheus** | `9090` | `http://<AZURE_IP>:9090/targets` | Thu thập (scrape) metrics định kỳ mỗi **10 giây** từ cả 5 microservices |
| **Grafana Dashboard** | `3001` | `http://<AZURE_IP>:3001` | Trực quan hóa thời gian thực **4 đỉnh**: Services UP, RPS, Latency p50/p95/p99, Error Rate 5xx, JVM Heap, CPU |
| **Vercel (FE CI/CD)** | HTTPS | `https://techgear-ecommerce-five.vercel.app` | Tự động build & deploy Next.js mỗi khi `git push origin main` (~40 giây) |
| **GitHub Actions (BE CI/CD)** | Cloud | Tab **Actions** trên GitHub | Tự động build Maven Java 17 + validate Docker Compose + SSH deploy lên Azure VM |

---

## 2. Cấu hình GitHub Secrets (làm 1 lần duy nhất để bật Auto-Deploy Backend)

Trên GitHub repository **`KHANGZKIT/Ecommerce-WebJava`** → **Settings → Secrets and variables → Actions → New repository secret**:

| Secret Name | Giá trị |
| :--- | :--- |
| `AZURE_HOST` | `20.247.122.104` |
| `AZURE_USER` | `techgear` |
| `AZURE_SSH_KEY` | Nội dung Private Key SSH tương ứng đã cài trong `~/.ssh/authorized_keys` trên Azure VM |

> **Lưu ý bảo mật:** Mở thêm Inbound Port **`3001`** (Grafana) và **`9090`** (Prometheus — nên chỉ cho `My IP` hoặc bật mật khẩu mạnh `GRAFANA_ADMIN_PASSWORD` trong `.env` trên Azure).

---

## 3. Lệnh kích hoạt lần đầu trên Azure VM (1 lần duy nhất)

```bash
cd ~/techgear-backend && git pull && sudo docker compose up -d --build
```
Chờ ~2–3 phút, kiểm tra cả 7 service cốt lõi + 2 service giám sát:
```bash
sudo docker compose ps
curl -s http://localhost:9090/api/v1/targets | grep -o '"health":"up"' | wc -l
```
*(Kết quả mong đợi: `5` target đều ở trạng thái **`up`**.)*

---

## 4. Kịch bản Demo trực tiếp trước giảng viên (~3 phút)

### Giai đoạn A — Mở sẵn 3 màn hình theo dõi song song
1. **Tab 1 — Web Live:** `https://techgear-ecommerce-five.vercel.app`
2. **Tab 2 — Grafana Dashboard:** `http://20.247.122.104:3001` *(Dashboard tự mở mặc định: **TECHGEAR — Microservices Observability**)*
3. **Tab 3 — GitHub Actions:** `https://github.com/KHANGZKIT/Ecommerce-WebJava/actions`

### Giai đoạn B — Kịch bản 1: Cập nhật tự động Frontend (Zero-downtime ~45s)
1. Sửa 1 dòng chữ khuyến mãi trên banner trang chủ (`frontend/components/home/FlagshipHero.tsx`), ví dụ đổi `GIẢM ĐẾN 5.000.000₫` → `DEMO BẢO VỆ — ƯU ĐÃI 5TR`.
2. Commit & push lên `main`:
   ```bash
   git add frontend/components/home/FlagshipHero.tsx
   git commit -m "demo: live CI/CD auto-update hero promo"
   git push origin main
   ```
3. **Thuyết trình cho thầy thấy:** Vercel tự phát hiện commit → build song song bản mới → đổi alias tức thì (bản cũ vẫn phục vụ bình thường, **không mất 1 giây downtime**). Nhấn F5 là thấy banner mới ngay!

### Giai đoạn C — Kịch bản 2: Cập nhật tự động Backend + Giám sát live trên Grafana
1. Mở tab **Grafana** (auto-refresh 10s), chỉ vào `Services UP = 5`, `P95 Latency`, `JVM Heap`.
2. Thực hiện 1 thay đổi nhỏ backend (ví dụ chỉnh thông điệp `/actuator/info` hoặc rule cấu hình) rồi `git push origin main`.
3. Mở tab **GitHub Actions** cho thầy xem pipeline 2 bước chạy tự động:
   - **`build-and-verify`**: `mvn -DskipTests package` + `docker compose config -q`
   - **`deploy-azure`**: SSH vào Azure VM → `git pull` → `sudo docker compose up -d --build` → `curl /actuator/health` & `/actuator/prometheus`.
4. Chuyển lại **Grafana** cho thầy thấy **biểu đồ JVM Heap & `Services UP` tự cập nhật khi container mới lên và phục vụ lưu lượng**, đồng thời **bắn thử tải bằng script mô phỏng** (k6 / PowerShell) để biểu đồ `RPS` và `Latency p50/p95/p99` nhảy trực quan theo thời gian thực!

### Giai đoạn D — Kịch bản 3: Giám sát sự cố & Rollback nhanh
- Nếu container gặp lỗi, Grafana đổi màu **`Services UP`** từ xanh (`5`) → cam/đỏ (`<5`) ngay trong vòng **10 giây**.
- Rollback về bản ổn định trước trong 10 giây:
  - **FE (Vercel):** Tab Deployments → chọn bản cũ → *Promote to Production*.
  - **BE (Azure):** `git checkout <commit_cu> && sudo docker compose up -d --build`.
