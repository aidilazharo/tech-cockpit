#!/usr/bin/env bash
set -euo pipefail
umask 077
ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if ! command -v node >/dev/null || ! command -v npm >/dev/null ||
   ! node -e 'if(Number(process.versions.node.split(".")[0])<24)process.exit(1)'; then
  echo "Install Node.js 24 or newer before running this script." >&2
  exit 1
fi

local_config() {
  local data="$HOME/.local/share/techcockpit/local-dev"
  if [[ -L "$HOME/.local/share/techcockpit" || -L "$data" ]]; then
    echo "Local data directory must not be a symlink." >&2
    return 1
  fi
  mkdir -p "$data"
  chmod 700 "$data"
  for name in storage session-secret techcockpit.db; do
    if [[ -L "$data/$name" ]]; then
      echo "Unsafe local data path: $name" >&2
      return 1
    fi
  done
  mkdir -p "$data/storage"
  chmod 700 "$data/storage"
  if [[ ! -e "$data/session-secret" ]]; then
    node -e 'require("node:fs").writeFileSync(process.argv[1],require("node:crypto").randomBytes(48).toString("hex")+"\n",{flag:"wx",mode:0o600})' "$data/session-secret"
  fi
  chmod 600 "$data/session-secret"
  SESSION_JWT_SECRET="$(cat "$data/session-secret")"
  [[ "$SESSION_JWT_SECRET" =~ ^[a-f0-9]{96}$ ]] || { echo "Invalid local signing secret" >&2; return 1; }
  export SESSION_JWT_SECRET
  export NODE_ENV=development DB_DRIVER=sqlite SQLITE_DEV_ONLY=true DEV_AUTH_MODE=local-auto-login
  export DB_PATH="$data/techcockpit.db" STORAGE_DRIVER=local STORAGE_LOCAL_PATH="$data/storage"
  export APP_BASE_URL=http://localhost:5173 API_BASE_URL=http://localhost:5173 FRONTEND_ORIGINS=http://localhost:5173 PORT=3000
  unset SAML_IDP_METADATA_URL SQLITE_DEV_PASSWORD SQLITE_DEV_PROXY_SOCKET
  echo "Local SQLite data directory: $data"
}

ensure_dependencies() {
  local cli="$1"
  if node "$ROOT/install/check-dependencies.mjs" "$cli"; then
    echo "Existing dependencies verified. Skipping npm ci."
  else
    echo "Missing or incomplete dependencies. Installing from npm cache first..."
    if ! npm ci --include=dev --bin-links=true --prefer-offline --no-audit --no-fund --fetch-retries=1 --fetch-timeout=30000; then
      echo "Dependency installation failed. Use an approved corporate npm registry or a complete offline cache; see install/README.md." >&2
      return 1
    fi
    node "$ROOT/install/check-dependencies.mjs" "$cli"
  fi
}

build_backend() {
  cd "$ROOT/NestJS_Backend"
  ensure_dependencies nest
  npm run build
}

install_frontend() {
  cd "$ROOT/ReactTS_Frontend"
  ensure_dependencies vite
}

run_frontend() {
  cd "$ROOT/ReactTS_Frontend"
  export VITE_SQLITE_LOCAL_DEV=true VITE_SQLITE_DEV_AUTO_LOGIN=true
  exec npm run dev -- --host localhost --port 5173 --strictPort
}

mode="${1:-all}"
if [[ "$mode" == offline ]]; then
  export NPM_CONFIG_OFFLINE=true
  echo "Offline npm mode: only cached packages will be used."
  mode=all
fi

case "$mode" in
  prepare) local_config ;;
  backend)
    node "$ROOT/install/check-development-branch.mjs"
    local_config
    build_backend
    exec node dist/main.js
    ;;
  frontend)
    node "$ROOT/install/check-development-branch.mjs"
    install_frontend
    run_frontend
    ;;
  all)
    node "$ROOT/install/check-development-branch.mjs"
    node "$ROOT/install/stop-local-servers.mjs"
    local_config
    build_backend
    install_frontend
    # Keep both processes in the foreground job; Ctrl+C stops them.
    (cd "$ROOT/NestJS_Backend" && exec node dist/main.js) &
    backend_pid=$!
    (run_frontend) &
    frontend_pid=$!
    (
      if node "$ROOT/install/wait-for-local.mjs"; then
        if command -v xdg-open >/dev/null && [[ -n "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ]]; then
          xdg-open http://localhost:5173/ || echo "Open http://localhost:5173 manually."
        else
          echo "App ready. Open http://localhost:5173 in your browser."
        fi
      else
        echo "Startup check failed. Inspect the server logs." >&2
      fi
    ) &
    browser_pid=$!
    cleanup() {
      kill "$backend_pid" "$frontend_pid" "$browser_pid" 2>/dev/null || true
      wait "$backend_pid" "$frontend_pid" "$browser_pid" 2>/dev/null || true
    }
    trap cleanup EXIT
    trap 'exit 130' INT
    trap 'exit 143' TERM
    echo "Checking backend and frontend before opening the browser."
    wait -n "$backend_pid" "$frontend_pid"
    ;;
  *) echo "Usage: bash install/install.sh [backend|frontend|prepare|offline]" >&2; exit 1 ;;
esac
