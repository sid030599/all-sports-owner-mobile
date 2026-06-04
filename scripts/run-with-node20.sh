#!/usr/bin/env bash
set -euo pipefail

if command -v brew >/dev/null 2>&1; then
  node20_bin="$(brew --prefix node@20 2>/dev/null)/bin"
  if [ -d "$node20_bin" ]; then
    export PATH="$node20_bin:$PATH"
  fi
fi

major="${NODE_MAJOR:-$(node -p "process.versions.node.split('.')[0]" 2>/dev/null || echo 0)}"
if [ "$major" -ge 23 ] 2>/dev/null; then
  echo ""
  echo "Expo does not run reliably on Node $(node -v). Install Node 20:"
  echo ""
  echo "  brew install node@20"
  echo "  npm run start"
  echo ""
  exit 1
fi

# Physical devices cannot reach 127.0.0.1 on your Mac — use LAN IP for Metro.
if [ -z "${REACT_NATIVE_PACKAGER_HOSTNAME:-}" ]; then
  for iface in en0 en1; do
    lan_ip="$(ipconfig getifaddr "$iface" 2>/dev/null || true)"
    if [ -n "$lan_ip" ]; then
      export REACT_NATIVE_PACKAGER_HOSTNAME="$lan_ip"
      break
    fi
  done
fi

exec "$@"
