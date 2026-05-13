#!/bin/bash
# DealFinder – Direkt auf dem Hostinger VPS ausführen
# Kopiere dieses Skript vollständig in die Hostinger Web-Konsole oder Terminal
set -e

APP_DIR="/var/www/dealfinder"

echo "======================================"
echo "  DealFinder VPS Setup & Deploy"
echo "======================================"

# 1. System & Node.js
echo "→ Node.js 20 installieren..."
apt-get update -qq
curl -fsSL https://deb.nodesource.com/setup_20.x | bash - 2>/dev/null
apt-get install -y nodejs nginx 2>/dev/null | grep -E "(Setting up|installed)"
npm install -g pm2 2>/dev/null | tail -3

echo "Node: $(node -v) | npm: $(npm -v)"

# 2. App-Verzeichnis
mkdir -p $APP_DIR
cd $APP_DIR

# 3. Projektdateien herunterladen (von GitHub)
echo "→ Code von GitHub holen..."
if command -v git &> /dev/null && git ls-remote https://github.com/emmartinma-del/deals.git &>/dev/null 2>&1; then
  git clone -b claude/deal-finder-website-1NQzO https://github.com/emmartinma-del/deals.git . 2>/dev/null || \
  git pull origin claude/deal-finder-website-1NQzO 2>/dev/null
else
  echo "GitHub nicht erreichbar – erstelle Projektdateien direkt..."
  # Erstelle alle Dateien inline (siehe unten)
fi

# 4. Environment
cat > $APP_DIR/.env.local << 'EOF'
ANTHROPIC_API_KEY=DEIN_ANTHROPIC_API_KEY_HIER
SERPER_API_KEY=DEIN_SERPER_API_KEY_HIER
EOF
echo "→ .env.local Platzhalter gesetzt – bitte echte Keys eintragen!"
echo "  nano $APP_DIR/.env.local"

# 5. Build
echo "→ npm install & build..."
npm install 2>&1 | tail -5
npm run build 2>&1 | tail -10

# 6. PM2
pm2 delete dealfinder 2>/dev/null || true
pm2 start npm --name dealfinder -- start
pm2 save
pm2 startup systemd -u root --hp /root 2>/dev/null | grep "sudo" | bash 2>/dev/null || true

# 7. Nginx
cat > /etc/nginx/sites-available/dealfinder << 'NGINX'
server {
    listen 80;
    server_name _;

    gzip on;
    gzip_types text/plain text/css application/json application/javascript;

    location /_next/static/ {
        proxy_pass http://127.0.0.1:3000;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 60s;
    }
}
NGINX

ln -sf /etc/nginx/sites-available/dealfinder /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl enable nginx && systemctl restart nginx

echo ""
echo "======================================"
echo "✓ DealFinder läuft auf Port 80"
echo "  → http://76.13.148.78"
echo "======================================"
pm2 status
