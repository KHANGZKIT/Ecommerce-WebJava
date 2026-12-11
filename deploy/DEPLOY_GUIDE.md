# Hướng Dẫn Deploy Miễn Phí 24/7: Vercel (Frontend) + Oracle Cloud Always Free (Backend)

Kiến trúc này tận dụng **Vercel** để host Next.js Frontend (HTTPS tự động, CDN toàn cầu) và **Oracle Cloud Always Free** (4 OCPU ARM + 24GB RAM miễn phí vĩnh viễn) để chạy toàn bộ 5 Spring Boot Microservices + Redis + 4 PostgreSQL DB qua Docker Compose.

> **Lợi ích cấu hình Proxy đã cài sẵn:** `frontend/next.config.ts` tự động forward mọi request `/api/*` từ Vercel sang `BACKEND_API_URL` (server-to-server). Trình duyệt khách hàng chỉ gọi HTTPS cùng domain Vercel → **không gặp lỗi CORS và không bị chặn Mixed Content HTTPS→HTTP**.

---

## Phần 1: Deploy Backend lên Oracle Cloud Always Free (~10 phút)

### Bước 1.1: Tạo VM miễn phí trên Oracle Cloud
1. Đăng ký / đăng nhập [Oracle Cloud Free Tier](https://www.oracle.com/cloud/free/) (cần thẻ Visa/Mastercard để xác minh, không trừ tiền).
2. Vào **Compute → Instances → Create Instance**:
   - **Image:** Ubuntu 22.04 hoặc 24.04
   - **Shape:** Click *Change shape* → chọn **Ampere (`VM.Standard.A1.Flex`)** → kéo lên **4 OCPU & 24 GB RAM** (Always Free).
   - **SSH Keys:** Tải xuống Private Key (`.key`) để SSH vào máy.
   - Bấm **Create** và ghi lại **Public IP Address** (ví dụ: `140.238.xxx.xxx`).

### Bước 1.2: Mở cổng 8080 trên Oracle Cloud Console
1. Trong trang Instance vừa tạo, bấm vào **Subnet** → bấm vào **Default Security List**.
2. Chọn **Add Ingress Rules**:
   - **Source CIDR:** `0.0.0.0/0`
   - **IP Protocol:** `TCP`
   - **Destination Port Range:** `8080`
   - Bấm **Add Ingress Rules**.

### Bước 1.3: Chạy script cài đặt tự động trên VPS
SSH vào máy chủ Oracle Cloud và chạy:
```bash
ssh -i path/to/your-private.key ubuntu@<ORACLE_PUBLIC_IP>
```
Sau đó chạy script dựng toàn bộ hệ thống:
```bash
curl -fsSL https://raw.githubusercontent.com/KHANGZKIT/Ecommerce-WebJava/main/deploy/oracle-setup.sh | bash
```
Kiểm tra API Gateway đã sống:
```bash
curl http://<ORACLE_PUBLIC_IP>:8080/api/products?page=0&size=2
```

### Bước 1.4: (Khuyên dùng) Chuyển 558 sản phẩm thật từ máy local lên Oracle Cloud
Trên máy Windows của bạn (khi Docker Desktop đang bật), xuất database `product_db`:
```powershell
docker exec product-db pg_dump -U postgres -d product_db --clean --if-exists > product_db_backup.sql
scp -i path/to/your-private.key product_db_backup.sql ubuntu@<ORACLE_PUBLIC_IP>:~/
```
Sau đó trên máy Oracle Cloud nạp vào container `product-db`:
```bash
cat ~/product_db_backup.sql | sudo docker exec -i product-db psql -U postgres -d product_db
```

---

## Phần 2: Deploy Frontend lên Vercel (~2 phút)

1. Đảm bảo code mới nhất đã được push lên GitHub (`https://github.com/KHANGZKIT/Ecommerce-WebJava.git`).
2. Vào [vercel.com/new](https://vercel.com/new) → **Import Git Repository** → chọn `KHANGZKIT/Ecommerce-WebJava`.
3. Cấu hình dự án:
   - **Framework Preset:** `Next.js`
   - **Root Directory:** bấm *Edit* và chọn **`frontend`**
   - **Environment Variables:** thêm 1 biến duy nhất:
     - Name: `BACKEND_API_URL`
     - Value: `http://<ORACLE_PUBLIC_IP>:8080` *(không có dấu `/` ở cuối)*
4. Bấm **Deploy**. Sau ~1 phút bạn sẽ có link HTTPS công khai (ví dụ `https://techgear-vn.vercel.app`) hoạt động 24/7 để gắn vào CV và GitHub!
