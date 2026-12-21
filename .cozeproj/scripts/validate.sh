#!/bin/bash
set -Eeuo pipefail

COZE_WORKSPACE_PATH="${COZE_WORKSPACE_PATH:-$(pwd)}"

cd "${COZE_WORKSPACE_PATH}/client"

echo "🔍 Running lint + type check..."
pnpm lint
pnpm build
echo "✅ Validate passed!"