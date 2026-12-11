#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# TechGear Microservices — Oracle Cloud Always Free (Ubuntu 22.04/24.04 ARM64)
# Installs Docker + Docker Compose, opens port 8080, clones repo, and starts DBs + Services
# ==============================================================================

REPO_URL="${1:-https://github.com/KHANGZKIT/Ecommerce-WebJava.git}"
APP_DIR="$HOME/techgear-backend"

echo "=== [1/5] Updating Ubuntu & installing Docker ==="
sudo apt-get update -y
sudo apt-get install -y ca-certificates curl git ufw
if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sudo sh
  sudo usermod -aG docker "$USER"
fi
sudo systemctl enable --now docker

echo "=== [1.5/5] Creating 2GB Swap (prevents OOM on low-cost Azure B2s / B1ms) ==="
if [ ! -f /swapfile ]; then
  sudo fallocate -l 2G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
fi

echo "=== [2/5] Opening API Gateway port 8080 (Ubuntu iptables + UFW) ==="
sudo iptables -I INPUT 6 -m state --state NEW -p tcp --dport 8080 -j ACCEPT || true
if command -v netfilter-persistent >/dev/null 2>&1; then
  sudo netfilter-persistent save || true
fi

echo "=== [3/5] Cloning / updating repository ==="
if [ -d "$APP_DIR/.git" ]; then
  cd "$APP_DIR"
  git pull --ff-only
else
  git clone "$REPO_URL" "$APP_DIR"
  cd "$APP_DIR"
fi

echo "=== [4/5] Creating .env if missing ==="
if [ ! -f .env ]; then
  GENERATED_JWT=$(openssl rand -base64 48 | tr -d '\n')
  cat > .env << EOF
POSTGRES_USER=postgres
POSTGRES_PASSWORD=TechGearProd2026ChangeMe
JWT_SECRET=${GENERATED_JWT}
MOMO_PARTNER_CODE=MOMO
MOMO_ACCESS_KEY=F8BBA842ECF85
MOMO_SECRET_KEY=K951B6PE1waDMi640xX08PD3vg6EkVlz
MOMO_ENDPOINT=https://test-payment.momo.vn
MOMO_REDIRECT_URL=https://techgear-ecommerce-five.vercel.app/payment-result
MOMO_IPN_URL=http://localhost:8080/api/v1/payments/momo/ipn
EOF
  echo "Created .env — please review/change passwords before public production use."
fi

echo "=== [5/5] Building & starting all microservices via Docker Compose ==="
sudo docker compose up -d --build

echo ""
echo "=== DONE! ==="
echo "Check container status: sudo docker compose ps"
echo "Test API Gateway:       curl http://localhost:8080/api/products?page=0&size=2"
echo "Remember to also open TCP port 8080 in Oracle Cloud Console -> VCN -> Security List -> Ingress Rules!"
