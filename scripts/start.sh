#!/bin/bash
set -Eeuo pipefail

COZE_WORKSPACE_PATH="${COZE_WORKSPACE_PATH:-$(pwd)}"
PORT=5001
DEPLOY_RUN_PORT="${DEPLOY_RUN_PORT:-$PORT}"

echo "========================================"
echo "Starting deployment service"
echo "========================================"
echo "Workspace: ${COZE_WORKSPACE_PATH}"
echo "Port: ${DEPLOY_RUN_PORT}"
echo "Current directory: $(pwd)"
echo ""

# 检查dist目录是否存在
DIST_DIR="${COZE_WORKSPACE_PATH}/dist"
if [ ! -d "${DIST_DIR}" ]; then
    echo "ERROR: dist directory not found at ${DIST_DIR}"
    echo "Current directory contents:"
    ls -la "${COZE_WORKSPACE_PATH}"
    exit 1
fi

echo "✓ dist directory exists"
cd "${DIST_DIR}"
echo "✓ Changed to directory: $(pwd)"
echo ""

# 检查是否有文件
if [ ! -f "index.html" ]; then
    echo "ERROR: index.html not found in dist directory"
    echo "dist directory contents:"
    ls -la
    exit 1
fi

echo "✓ index.html found"
echo "dist directory contents:"
ls -lh
echo ""
echo "========================================"
echo "Starting HTTP server..."
echo "========================================"

# 使用Python HTTP服务器（最稳定的选择）
if command -v python3 &> /dev/null; then
    echo "Using Python3 HTTP server on port ${DEPLOY_RUN_PORT}"
    python3 -m http.server ${DEPLOY_RUN_PORT} --bind 0.0.0.0
elif command -v python &> /dev/null; then
    echo "Using Python HTTP server on port ${DEPLOY_RUN_PORT}"
    python -m http.server ${DEPLOY_RUN_PORT} --bind 0.0.0.0
else
    echo "ERROR: Python not found"
    exit 1
fi
