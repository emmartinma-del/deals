#!/bin/bash
# DealFinder – Automatisches Deployment-Skript für Hostinger VPS
# Ausführen von deinem lokalen Computer: bash deploy-to-hostinger.sh
set -e

SERVER_IP="76.13.148.78"
SERVER_USER="root"
SERVER_PASS="DEIN_ROOT_PASSWORT_HIER"
APP_DIR="/var/www/dealfinder"
DOMAIN="$SERVER_IP"  # Ersetze mit deiner Domain, z.B. deals.deinedomain.ch

echo "======================================"
echo "  DealFinder → Hostinger VPS Deploy"
echo "======================================"

# Prüfe ob sshpass vorhanden ist
if ! command -v sshpass &> /dev/null; then
  echo "Installiere sshpass..."
  if [[ "$OSTYPE" == "darwin"* ]]; then
    brew install sshpass 2>/dev/null || {
      echo "Bitte installiere sshpass: brew install hudochenkov/sshpass/sshpass"
      exit 1
    }
  else
    sudo apt-get install -y sshpass 2>/dev/null || sudo yum install -y sshpass 2>/dev/null
  fi
fi

SSH_CMD="sshpass -p \"$SERVER_PASS\" ssh -o StrictHostKeyChecking=no root@$SERVER_IP"
SCP_CMD="sshpass -p \"$SERVER_PASS\" scp -o StrictHostKeyChecking=no"

echo ""
echo "1) Verbinde mit Server und installiere Abhängigkeiten..."
sshpass -p "$SERVER_PASS" ssh -o StrictHostKeyChecking=no root@$SERVER_IP bash << 'ENDSSH'
set -e
echo "→ System aktualisieren..."
apt-get update -qq

# Node.js 20 installieren
if ! command -v node &> /dev/null || [[ $(node -v | cut -d'v' -f2 | cut -d'.' -f1) -lt 18 ]]; then
  echo "→ Node.js 20 installieren..."
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
fi

echo "Node: $(node -v), npm: $(npm -v)"

# PM2 installieren
if ! command -v pm2 &> /dev/null; then
  echo "→ PM2 installieren..."
  npm install -g pm2
fi

# Nginx installieren
if ! command -v nginx &> /dev/null; then
  echo "→ Nginx installieren..."
  apt-get install -y nginx
fi

echo "→ App-Verzeichnis vorbereiten..."
mkdir -p /var/www/dealfinder
echo "Server-Setup OK"
ENDSSH

echo ""
echo "2) App-Dateien übertragen (rsync)..."
# Erstelle temporäres tar ohne node_modules und .next
cd /home/user/deals
tar --exclude='./node_modules' --exclude='./.next' --exclude='./.git' -czf /tmp/dealfinder.tar.gz .

sshpass -p "$SERVER_PASS" scp -o StrictHostKeyChecking=no /tmp/dealfinder.tar.gz root@$SERVER_IP:/tmp/
rm /tmp/dealfinder.tar.gz

echo ""
echo "3) App auf Server entpacken und bauen..."
sshpass -p "$SERVER_PASS" ssh -o StrictHostKeyChecking=no root@$SERVER_IP bash << 'ENDSSH'
set -e
cd /var/www/dealfinder
tar -xzf /tmp/dealfinder.tar.gz
rm /tmp/dealfinder.tar.gz

echo "→ npm install..."
npm install --production=false

echo "→ Next.js Build..."
npm run build

echo "→ PM2 Setup..."
pm2 delete dealfinder 2>/dev/null || true
pm2 start npm --name dealfinder -- start
pm2 save
pm2 startup systemd -u root --hp /root 2>/dev/null | tail -1 | bash 2>/dev/null || true

echo "Build & Start OK → Port 3000"
ENDSSH

echo ""
echo "4) Nginx konfigurieren..."
sshpass -p "$SERVER_PASS" ssh -o StrictHostKeyChecking=no root@$SERVER_IP bash << ENDSSH
cat > /etc/nginx/sites-available/dealfinder << 'NGINX'
server {
    listen 80;
    server_name _;

    client_max_body_size 10M;
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;

    location /_next/static/ {
        proxy_pass http://127.0.0.1:3000;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
        proxy_read_timeout 60s;
    }
}
NGINX

ln -sf /etc/nginx/sites-available/dealfinder /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl restart nginx
echo "Nginx OK"
ENDSSH

echo ""
echo "======================================"
echo "✓ Deployment abgeschlossen!"
echo "  URL: http://$SERVER_IP"
echo "======================================"
