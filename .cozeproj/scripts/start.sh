#!/bin/bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
FRONTEND_DIR="${PROJECT_DIR}/client"

PORT="${DEPLOY_RUN_PORT:-5000}"

cd "${FRONTEND_DIR}"

echo "Starting static server for dist/ on port ${PORT}..."
exec node server.cjs