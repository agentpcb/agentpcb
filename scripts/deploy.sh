#!/usr/bin/env bash
set -euo pipefail

HOST="${DEPLOY_HOST:-agentpcb}"
REMOTE_DIR="${DEPLOY_DIR:-/www/wwwroot/agentpcb.com}"
STAGE_DIR="/tmp/agentpcb_dist_stage"

if [ ! -f "dist/index.html" ]; then
  echo "dist/index.html not found. Run 'npm run build' first." >&2
  exit 1
fi

echo "Uploading dist/ to ${HOST}:${STAGE_DIR}..."
ssh -o BatchMode=yes "${HOST}" "rm -rf '${STAGE_DIR}' && mkdir -p '${STAGE_DIR}'"
tar -czf - -C dist . | ssh -o BatchMode=yes "${HOST}" "tar -xzf - -C '${STAGE_DIR}'"

echo "Syncing into ${REMOTE_DIR} (preserving .user.ini and .well-known)..."
ssh -o BatchMode=yes "${HOST}" "
  set -euo pipefail
  sudo find '${REMOTE_DIR}' -mindepth 1 -maxdepth 1 ! -name '.user.ini' ! -name '.well-known' -exec rm -rf {} +
  sudo cp -a '${STAGE_DIR}/.' '${REMOTE_DIR}/'
  sudo find '${REMOTE_DIR}' -mindepth 1 -maxdepth 1 ! -name '.user.ini' ! -name '.well-known' -exec chown -R www:www {} +
  rm -rf '${STAGE_DIR}'
"

echo "Deploy complete -> https://agentpcb.com"
