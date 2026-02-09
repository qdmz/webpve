#!/bin/bash
set -Eeuo pipefail

COZE_WORKSPACE_PATH="${COZE_WORKSPACE_PATH:-$(pwd)}"
PORT=5000

cd "${COZE_WORKSPACE_PATH}/dist"

echo "Starting static HTTP server on port ${PORT}..."
echo "Serving files from: $(pwd)"
echo "Access URLs:"
echo "  - Local: http://localhost:${PORT}/"
echo "  - Network: http://9.129.252.162:${PORT}/"
echo "  - Debug page: http://9.129.252.162:${PORT}/debug.html"

# 使用Python HTTP服务器
python3 -m http.server ${PORT} --bind 0.0.0.0
