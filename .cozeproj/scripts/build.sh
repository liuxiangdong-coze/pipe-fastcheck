#!/bin/bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
FRONTEND_DIR="${PROJECT_DIR}/client"

cd "${FRONTEND_DIR}"

echo "Installing dependencies..."
pnpm install --prefer-frozen-lockfile --prefer-offline --loglevel debug --reporter=append-only || pnpm install --reporter=append-only

echo "Building frontend with Vite..."
pnpm build

echo "Build completed successfully!"