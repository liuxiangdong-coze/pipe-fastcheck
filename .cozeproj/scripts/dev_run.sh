#!/bin/bash
set -Eeuo pipefail

COZE_WORKSPACE_PATH="${COZE_WORKSPACE_PATH:-$(pwd)}"
PORT="${PORT:-9090}"
DEPLOY_RUN_PORT="${DEPLOY_RUN_PORT:-${PORT}}"

cd "${COZE_WORKSPACE_PATH}/client"

echo "Starting Vite dev server on port ${DEPLOY_RUN_PORT}..."
exec pnpm dev --port "${DEPLOY_RUN_PORT}" --host