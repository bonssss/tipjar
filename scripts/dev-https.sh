#!/bin/sh
# Runs the dev server on https://localhost:3000, which Chapa needs to send people back.
set -e
cd "$(dirname "$0")/.."
if [ ! -f certificates/localhost.pem ]; then
  mkdir -p certificates
  openssl req -x509 -newkey rsa:2048 -nodes -days 365 -subj "/CN=localhost" \
    -addext "subjectAltName=DNS:localhost,IP:127.0.0.1" \
    -keyout certificates/localhost-key.pem -out certificates/localhost.pem 2>/dev/null
  chmod 600 certificates/localhost-key.pem
fi
NEXT_PUBLIC_APP_URL="https://localhost:${PORT:-3000}" exec ./node_modules/.bin/next dev -p "${PORT:-3000}" \
  --experimental-https \
  --experimental-https-key ./certificates/localhost-key.pem \
  --experimental-https-cert ./certificates/localhost.pem
