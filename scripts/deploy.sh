#!/usr/bin/env bash
# Polisha AI one-command deploy on a fresh Ubuntu VPS with Docker + Caddy.
# Usage: DOMAIN=polisha.example.com ./scripts/deploy.sh
set -euo pipefail
DOMAIN="${DOMAIN:?Set DOMAIN=your-domain.example.com}"
cd "$(dirname "$0")/.."

if [ ! -f .env ]; then
  cat > .env <<ENV
NEXT_PUBLIC_APP_URL=https://${DOMAIN}
TRUST_PROXY=1
AI_API_KEY=
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-6-luna
RESEND_API_KEY=
EMAIL_FROM=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_STARTER=
STRIPE_PRICE_PRO=
HEALTH_TOKEN=$(openssl rand -hex 24)
ENV
  echo "Created .env — fill in AI/Resend/Stripe keys, then re-run."
fi

docker compose up -d --build

if command -v caddy >/dev/null 2>&1; then
  sudo tee /etc/caddy/Caddyfile >/dev/null <<CADDY
${DOMAIN} {
    reverse_proxy 127.0.0.1:3000
}
CADDY
  sudo systemctl reload caddy || sudo systemctl restart caddy
else
  echo "Caddy not installed. Install it, then point ${DOMAIN} at 127.0.0.1:3000."
fi

for i in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:3000/api/health" >/dev/null; then
    echo "Polisha AI is up: https://${DOMAIN}"
    exit 0
  fi
  sleep 2
done
echo "Health check failed — see: docker compose logs polisha" >&2
exit 1
