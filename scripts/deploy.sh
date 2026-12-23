#!/usr/bin/env bash
set -euo pipefail

HOST="${DEPLOY_HOST:-agentpcb}"
REMOTE_DIR="${DEPLOY_DIR:-/www/wwwroot/agentpcb.com}"
STAGE_DIR="/tmp/agentpcb_dist_stage"

if [ ! -f "dist/index.html" ]; then
  echo "dist/index.html not found. Run 'npm run build' first." >&2
  exit 1
fi

echo "1) Uploading dist/ to ${HOST}:${STAGE_DIR}..."
ssh -o BatchMode=yes "${HOST}" "rm -rf '${STAGE_DIR}' && mkdir -p '${STAGE_DIR}'"
tar -czf - -C dist . | ssh -o BatchMode=yes "${HOST}" "tar -xzf - -C '${STAGE_DIR}'"

echo "2) Syncing static site into ${REMOTE_DIR} (preserving .user.ini and .well-known)..."
ssh -o BatchMode=yes "${HOST}" "
  set -euo pipefail
  sudo find '${REMOTE_DIR}' -mindepth 1 -maxdepth 1 ! -name '.user.ini' ! -name '.well-known' -exec rm -rf {} +
  sudo cp -a '${STAGE_DIR}/.' '${REMOTE_DIR}/'
  sudo find '${REMOTE_DIR}' -mindepth 1 -maxdepth 1 ! -name '.user.ini' ! -name '.well-known' -exec chown -R www:www {} +
  rm -rf '${STAGE_DIR}'
"

echo "3) Deploying Python SQLite API service and Nginx /api/ proxy..."
tar -czf - -C server api_server.py agentpcb-api.service nginx-api.conf | ssh -o BatchMode=yes "${HOST}" "
  set -euo pipefail
  rm -rf /tmp/agentpcb_api_stage && mkdir -p /tmp/agentpcb_api_stage
  tar -xzf - -C /tmp/agentpcb_api_stage
  sudo mkdir -p /opt/agentpcb-api /var/lib/agentpcb /var/lib/agentpcb/uploads
  sudo cp /tmp/agentpcb_api_stage/api_server.py /opt/agentpcb-api/api_server.py
  sudo chmod 755 /opt/agentpcb-api/api_server.py
  sudo chown -R www:www /opt/agentpcb-api /var/lib/agentpcb
  sudo cp /tmp/agentpcb_api_stage/agentpcb-api.service /etc/systemd/system/agentpcb-api.service
  sudo systemctl daemon-reload
  sudo systemctl enable --now agentpcb-api.service
  sudo systemctl restart agentpcb-api.service
  sudo cp /tmp/agentpcb_api_stage/nginx-api.conf /www/server/panel/vhost/nginx/extension/agentpcb.com/agentpcb-api.conf
  sudo /www/server/nginx/sbin/nginx -t
  sudo /www/server/nginx/sbin/nginx -s reload
  rm -rf /tmp/agentpcb_api_stage
"

echo "Deploy complete -> https://agentpcb.com"
