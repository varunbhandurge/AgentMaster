#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_PORT="${BACKEND_PORT:-8000}"
FRONTEND_PORT="${FRONTEND_PORT:-3001}"

echo "Starting Agent Master OS..."
echo "  Backend:  http://localhost:${BACKEND_PORT}"
echo "  Frontend: http://localhost:${FRONTEND_PORT}"

(cd "${ROOT_DIR}/backend" && uv run uvicorn app.main:app --host 0.0.0.0 --port "${BACKEND_PORT}") &
BACKEND_PID=$!

(cd "${ROOT_DIR}/frontend" && npm run dev -- -p "${FRONTEND_PORT}") &
FRONTEND_PID=$!

cleanup() {
  echo ""
  echo "Stopping Agent Master OS..."
  kill "${BACKEND_PID}" "${FRONTEND_PID}" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

wait "${BACKEND_PID}" "${FRONTEND_PID}"
