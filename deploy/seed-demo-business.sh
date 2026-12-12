#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# TechGear — Seed 10 realistic Vietnamese customers + 12 multi-year orders & payments
# Safe & idempotent (ON CONFLICT DO NOTHING + sequence sync)
# ==============================================================================

echo "=== [1/3] Seeding 10 realistic customers into user-db ==="
sudo docker exec -i user-db psql -U postgres -d user_db << 'SQL'
INSERT INTO users (id, first_name, last_name, email, password, phone, role, enabled, created_at, updated_at) VALUES
(101, 'Minh',   'Nguyễn Văn',  'minh.nguyen@gmail.com',    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '0912345601', 'CUSTOMER', true, '2024-11-15 09:20:00', '2024-11-15 09:20:00'),
(102, 'Hương',  'Trần Thị',    'huong.tran@gmail.com',     '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '0912345602', 'CUSTOMER', true, '2025-02-10 14:15:00', '2025-02-10 14:15:00'),
(103, 'Đức',    'Lê Hoàng',    'duc.lehoang@gmail.com',    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '0912345603', 'CUSTOMER', true, '2025-06-18 10:40:00', '2025-06-18 10:40:00'),
(104, 'Anh',    'Phạm Tuấn',   'tuananh.pham@gmail.com',   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '0912345604', 'CUSTOMER', true, '2025-09-05 16:05:00', '2025-09-05 16:05:00'),
(105, 'Linh',   'Vũ Khánh',    'khanhlinh.vu@gmail.com',   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '0912345605', 'CUSTOMER', true, '2025-12-01 11:30:00', '2025-12-01 11:30:00'),
(106, 'Huy',    'Đặng Quang',  'quanghuy.dang@gmail.com',  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '0912345606', 'CUSTOMER', true, '2026-03-14 08:50:00', '2026-03-14 08:50:00'),
(107, 'Thảo',   'Bùi Phương',  'phuongthao.bui@gmail.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '0912345607', 'CUSTOMER', true, '2026-06-02 19:22:00', '2026-06-02 19:22:00'),
(108, 'Nam',    'Đỗ Hải',      'hainam.do@gmail.com',      '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '0912345608', 'CUSTOMER', true, '2026-08-20 13:10:00', '2026-08-20 13:10:00'),
(109, 'Trang',  'Hoàng Thu',   'thutrang.hoang@gmail.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '0912345609', 'CUSTOMER', true, '2026-10-11 15:45:00', '2026-10-11 15:45:00'),
(110, 'Long',   'Ngô Thành',   'thanhlong.ngo@gmail.com',  '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '0912345610', 'CUSTOMER', true, '2026-11-25 20:05:00', '2026-11-25 20:05:00')
ON CONFLICT (id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('users', 'id'), GREATEST((SELECT COALESCE(MAX(id), 1) FROM users), 110));
SQL

echo "=== [2/3] Seeding 12 multi-year orders & items into order-db ==="
sudo docker exec -i order-db psql -U postgres -d order_db << 'SQL'
INSERT INTO orders (id, user_id, total_amount, status, shipping_address, payment_transaction_id, notes, created_at, updated_at) VALUES
(1001, 101, 25990000.00, 'DELIVERED',  'Số 298 Cầu Diễn, Bắc Từ Liêm, Hà Nội',        'TXN-TG-20241118-01', 'Giao giờ hành chính, xuất hóa đơn VAT',       '2024-11-18 10:15:00', '2024-11-20 14:30:00'),
(1002, 102, 17890000.00, 'DELIVERED',  'Số 45 Nguyễn Trãi, Thanh Xuân, Hà Nội',       'TXN-TG-20250214-02', 'Kiểm tra máy nguyên seal trước khi nhận',     '2025-02-14 15:20:00', '2025-02-16 11:00:00'),
(1003, 103, 29990000.00, 'DELIVERED',  'Số 128 Xuân Thủy, Cầu Giấy, Hà Nội',          'TXN-TG-20250622-03', 'Màn hình test điểm chết tại showroom',        '2025-06-22 09:45:00', '2025-06-23 16:10:00'),
(1004, 104, 38490000.00, 'DELIVERED',  'Số 88 Lê Lợi, Quận 1, TP. Hồ Chí Minh',       'TXN-TG-20250910-04', 'Giao nhanh 2H, gọi trước 15 phút',            '2025-09-10 14:05:00', '2025-09-10 16:30:00'),
(1005, 105, 21790000.00, 'DELIVERED',  'Số 19 Trần Phú, Hà Đông, Hà Nội',             'TXN-TG-20251205-05', 'Kèm balo và chuột khuyến mãi',                '2025-12-05 11:25:00', '2025-12-07 09:50:00'),
(1006, 106, 30990000.00, 'DELIVERED',  'Số 210 Hoàng Quốc Việt, Cầu Giấy, Hà Nội',    'TXN-TG-20260319-06', 'Cài đặt sẵn bộ công cụ lập trình',            '2026-03-19 16:40:00', '2026-03-21 10:15:00'),
(1007, 107, 18890000.00, 'DELIVERED',  'Số 54 Giải Phóng, Hai Bà Trưng, Hà Nội',      'TXN-TG-20260608-07', 'Giao tận nơi, thanh toán MoMo',               '2026-06-08 13:12:00', '2026-06-09 17:40:00'),
(1008, 108, 39780000.00, 'DELIVERED',  'Số 77 Nguyễn Văn Linh, Hải Châu, Đà Nẵng',    'TXN-TG-20260825-08', 'Combo Laptop Gaming + Tai nghe Razer',        '2026-08-25 18:30:00', '2026-08-28 11:20:00'),
(1009, 109, 89990000.00, 'SHIPPED',    'Số 12 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội',     'TXN-TG-20261014-09', 'Đơn VIP flagship ASUS Zenbook Duo',           '2026-10-14 09:05:00', '2026-10-15 10:00:00'),
(1010, 110, 35980000.00, 'PROCESSING', 'Số 312 Hồ Tùng Mậu, Nam Từ Liêm, Hà Nội',     'TXN-TG-20261128-10', 'Đang đóng gói chống sốc 2 lớp',               '2026-11-28 19:50:00', '2026-11-29 08:30:00'),
(1011, 101, 11280000.00, 'CONFIRMED',  'Số 298 Cầu Diễn, Bắc Từ Liêm, Hà Nội',        'TXN-TG-20261209-11', 'Khách cũ mua thêm màn hình & tai nghe',       '2026-12-09 10:20:00', '2026-12-09 10:25:00'),
(1012, 104, 17890000.00, 'PENDING',    'Số 88 Lê Lợi, Quận 1, TP. Hồ Chí Minh',       'TXN-TG-20261211-12', 'Chờ xác nhận khung giờ giao hàng',            '2026-12-11 21:15:00', '2026-12-11 21:15:00')
ON CONFLICT (id) DO NOTHING;

INSERT INTO order_items (id, order_id, product_id, product_name, product_sku, unit_price, quantity, subtotal) VALUES
(2001, 1001, 36,  'Laptop gaming Acer Aspire 7 A715-59G-59RD (Core 5-210H / RTX 3050 / 16GB / 512GB)', 'TG-GVN-0001',     25990000.00, 1, 25990000.00),
(2002, 1002, 38,  'Laptop Acer Aspire Lite 15 AL15-410P-R1W8 (Ryzen 5-3500U / 8GB / 512GB)',           'TG-GVN-0003',     17890000.00, 1, 17890000.00),
(2003, 1003, 490, 'Màn hình BenQ Zowie XL2586X+ 25" 600Hz DyAc 2 chuyên game',                         'GVN-11-E5D573FC', 29990000.00, 1, 29990000.00),
(2004, 1004, 37,  'Laptop gaming Acer Nitro ProPanel ANV15-52-556L (Core 5-210H / RTX 5050 8GB)',      'TG-GVN-0002',     38490000.00, 1, 38490000.00),
(2005, 1005, 39,  'Laptop Acer Aspire Lite 14 AL14-53M-53E8 (Core 5-120U / 16GB / 512GB)',             'TG-GVN-0004',     21790000.00, 1, 21790000.00),
(2006, 1006, 214, 'Laptop gaming Acer Nitro ProPanel ANV16-I12-53VH (Core 5-205H / 16GB)',             'TG-GVN-0191',     30990000.00, 1, 30990000.00),
(2007, 1007, 73,  'Laptop Acer Aspire Lite 15 AL15-53P-56QH (Core 5-120U / 8GB / 512GB)',              'TG-GVN-0040',     18890000.00, 1, 18890000.00),
(2008, 1008, 37,  'Laptop gaming Acer Nitro ProPanel ANV15-52-556L (Core 5-210H / RTX 5050 8GB)',      'TG-GVN-0002',     38490000.00, 1, 38490000.00),
(2009, 1008, 294, 'Tai nghe Razer BlackShark V2 X For PlayStation',                                    'TG-GVN-HDP-0074',  1290000.00, 1,  1290000.00),
(2010, 1009, 136, 'Laptop ASUS Zenbook Duo 14 UX8407AA-SN138WS (Ultra X9 / 32GB / 1TB)',               'TG-GVN-0110',     89990000.00, 1, 89990000.00),
(2011, 1010, 36,  'Laptop gaming Acer Aspire 7 A715-59G-59RD (Core 5-210H / RTX 3050 / 16GB)',         'TG-GVN-0001',     25990000.00, 1, 25990000.00),
(2012, 1010, 585, 'Màn hình BenQ Zowie XL2540X+ 24" 280Hz chuyên game',                                'GVN-11-3800346B',  9990000.00, 1,  9990000.00),
(2013, 1011, 585, 'Màn hình BenQ Zowie XL2540X+ 24" 280Hz chuyên game',                                'GVN-11-3800346B',  9990000.00, 1,  9990000.00),
(2014, 1011, 294, 'Tai nghe Razer BlackShark V2 X For PlayStation',                                    'TG-GVN-HDP-0074',  1290000.00, 1,  1290000.00),
(2015, 1012, 38,  'Laptop Acer Aspire Lite 15 AL15-410P-R1W8 (Ryzen 5-3500U / 8GB / 512GB)',           'TG-GVN-0003',     17890000.00, 1, 17890000.00)
ON CONFLICT (id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('orders', 'id'), GREATEST((SELECT COALESCE(MAX(id), 1) FROM orders), 1012));
SELECT setval(pg_get_serial_sequence('order_items', 'id'), GREATEST((SELECT COALESCE(MAX(id), 1) FROM order_items), 2015));
SQL

echo "=== [3/3] Seeding 12 matching payment transactions into payment-db ==="
sudo docker exec -i payment-db psql -U postgres -d payment_db << 'SQL'
INSERT INTO payments (id, transaction_id, order_id, user_id, amount, payment_method, status, provider_order_id, request_id, momo_trans_id, message, created_at, updated_at) VALUES
(3001, 'TXN-TG-20241118-01', 1001, 101, 25990000.00, 'MOMO',        'SUCCESS', 'MOMO-1001', 'REQ-1001', 420241118001, 'Thanh toán MoMo thành công',           '2024-11-18 10:16:00', '2024-11-18 10:16:00'),
(3002, 'TXN-TG-20250214-02', 1002, 102, 17890000.00, 'CREDIT_CARD', 'SUCCESS', 'CARD-1002', 'REQ-1002', 420250214002, 'Thanh toán thẻ tín dụng thành công',   '2025-02-14 15:21:00', '2025-02-14 15:21:00'),
(3003, 'TXN-TG-20250622-03', 1003, 103, 29990000.00, 'NET_BANKING', 'SUCCESS', 'BANK-1003', 'REQ-1003', 420250622003, 'Chuyển khoản ngân hàng thành công',    '2025-06-22 09:46:00', '2025-06-22 09:46:00'),
(3004, 'TXN-TG-20250910-04', 1004, 104, 38490000.00, 'MOMO',        'SUCCESS', 'MOMO-1004', 'REQ-1004', 420250910004, 'Thanh toán MoMo thành công',           '2025-09-10 14:06:00', '2025-09-10 14:06:00'),
(3005, 'TXN-TG-20251205-05', 1005, 105, 21790000.00, 'WALLET',      'SUCCESS', 'WLT-1005',  'REQ-1005', 420251205005, 'Thanh toán ví điện tử thành công',     '2025-12-05 11:26:00', '2025-12-05 11:26:00'),
(3006, 'TXN-TG-20260319-06', 1006, 106, 30990000.00, 'MOMO',        'SUCCESS', 'MOMO-1006', 'REQ-1006', 420260319006, 'Thanh toán MoMo thành công',           '2026-03-19 16:41:00', '2026-03-19 16:41:00'),
(3007, 'TXN-TG-20260608-07', 1007, 107, 18890000.00, 'MOMO',        'SUCCESS', 'MOMO-1007', 'REQ-1007', 420260608007, 'Thanh toán MoMo thành công',           '2026-06-08 13:13:00', '2026-06-08 13:13:00'),
(3008, 'TXN-TG-20260825-08', 1008, 108, 39780000.00, 'CREDIT_CARD', 'SUCCESS', 'CARD-1008', 'REQ-1008', 420260825008, 'Thanh toán thẻ tín dụng thành công',   '2026-08-25 18:31:00', '2026-08-25 18:31:00'),
(3009, 'TXN-TG-20261014-09', 1009, 109, 89990000.00, 'NET_BANKING', 'SUCCESS', 'BANK-1009', 'REQ-1009', 420261014009, 'Chuyển khoản đơn VIP thành công',      '2026-10-14 09:06:00', '2026-10-14 09:06:00'),
(3010, 'TXN-TG-20261128-10', 1010, 110, 35980000.00, 'MOMO',        'SUCCESS', 'MOMO-1010', 'REQ-1010', 420261128010, 'Thanh toán MoMo thành công',           '2026-11-28 19:51:00', '2026-11-28 19:51:00'),
(3011, 'TXN-TG-20261209-11', 1011, 101, 11280000.00, 'MOMO',        'SUCCESS', 'MOMO-1011', 'REQ-1011', 420261209011, 'Thanh toán MoMo thành công',           '2026-12-09 10:21:00', '2026-12-09 10:21:00'),
(3012, 'TXN-TG-20261211-12', 1012, 104, 17890000.00, 'MOMO',        'PENDING', 'MOMO-1012', 'REQ-1012', NULL,         'Đang chờ khách hoàn tất thanh toán',   '2026-12-11 21:16:00', '2026-12-11 21:16:00')
ON CONFLICT (id) DO UPDATE SET momo_trans_id = EXCLUDED.momo_trans_id;

SELECT setval(pg_get_serial_sequence('payments', 'id'), GREATEST((SELECT COALESCE(MAX(id), 1) FROM payments), 3012));
SQL

echo "=== DONE! Summary ==="
sudo docker exec user-db psql -U postgres -d user_db -c "SELECT count(*) AS users FROM users;"
sudo docker exec order-db psql -U postgres -d order_db -c "SELECT count(*) AS orders, SUM(total_amount) AS total_vnd FROM orders WHERE status IN ('CONFIRMED','PROCESSING','SHIPPED','DELIVERED');"
sudo docker exec payment-db psql -U postgres -d payment_db -c "SELECT count(*) AS payments FROM payments;"
