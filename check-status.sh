#!/bin/bash

echo "========================================="
echo "PVE管理系统 - 服务状态检查"
echo "========================================="
echo ""

# 检查端口5000
echo "1. 检查端口5000状态..."
PORT_STATUS=$(ss -lptn 'sport = :5000' 2>/dev/null | grep LISTEN)
if [ -n "$PORT_STATUS" ]; then
    echo "   ✅ 端口5000正在监听"
    echo "   $PORT_STATUS"
else
    echo "   ❌ 端口5000未监听"
fi
echo ""

# 检查HTTP响应
echo "2. 检查HTTP服务..."
HTTP_STATUS=$(curl -I -s -o /dev/null -w "%{http_code}" http://localhost:5000 2>/dev/null)
if [ "$HTTP_STATUS" = "200" ]; then
    echo "   ✅ HTTP服务正常 (状态码: 200)"
else
    echo "   ❌ HTTP服务异常 (状态码: $HTTP_STATUS)"
fi
echo ""

# 检查进程
echo "3. 检查运行进程..."
VITE_PROCESS=$(ps aux | grep -E "vite.*5000" | grep -v grep)
if [ -n "$VITE_PROCESS" ]; then
    echo "   ✅ Vite进程运行中"
    echo "$VITE_PROCESS" | head -n 1
else
    echo "   ❌ 未找到Vite进程"
fi
echo ""

# 检查文件
echo "4. 检查关键文件..."
FILES=(
    "src/index.tsx"
    "src/App.tsx"
    "package.json"
    "index.html"
    "tsconfig.json"
)
for file in "${FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "   ✅ $file"
    else
        echo "   ❌ $file (缺失)"
    fi
done
echo ""

# 检查构建产物
echo "5. 检查构建产物..."
if [ -d "dist" ]; then
    echo "   ✅ dist目录存在"
    if [ -f "dist/index.html" ]; then
        echo "   ✅ dist/index.html 存在"
    else
        echo "   ❌ dist/index.html 缺失"
    fi
    ASSETS_COUNT=$(find dist/assets -type f 2>/dev/null | wc -l)
    echo "   📦 dist/assets 文件数: $ASSETS_COUNT"
else
    echo "   ⚠️  dist目录不存在（需要先构建）"
fi
echo ""

# 检查依赖
echo "6. 检查依赖安装..."
if [ -d "node_modules" ]; then
    echo "   ✅ node_modules目录存在"
    PACKAGES=$(ls -1 node_modules 2>/dev/null | wc -l)
    echo "   📦 已安装包数量: $PACKAGES"
else
    echo "   ❌ node_modules目录缺失"
    echo "   💡 运行 'pnpm install' 安装依赖"
fi
echo ""

# 提供访问信息
echo "========================================="
echo "访问信息"
echo "========================================="
echo "前端预览地址: http://localhost:5000"
echo "登录页面: http://localhost:5000/login"
echo "注册页面: http://localhost:5000/register"
echo ""

# 提供操作建议
echo "========================================="
echo "快速操作"
echo "========================================="
echo "启动开发服务: pnpm dev"
echo "构建生产版本: pnpm build"
echo "启动生产服务: pnpm start"
echo "检查类型错误: pnpm ts-check"
echo "安装依赖: pnpm install"
echo ""

# 检查是否有错误
echo "========================================="
echo "诊断结果"
echo "========================================="
ISSUES=0

if [ -z "$PORT_STATUS" ]; then
    echo "❌ 端口5000未监听，服务可能未启动"
    ISSUES=$((ISSUES + 1))
fi

if [ "$HTTP_STATUS" != "200" ]; then
    echo "❌ HTTP服务响应异常"
    ISSUES=$((ISSUES + 1))
fi

if [ -z "$VITE_PROCESS" ]; then
    echo "❌ Vite进程未运行"
    ISSUES=$((ISSUES + 1))
fi

if [ ! -f "src/index.tsx" ]; then
    echo "❌ 关键文件缺失"
    ISSUES=$((ISSUES + 1))
fi

if [ $ISSUES -eq 0 ]; then
    echo "✅ 所有检查通过！系统运行正常"
else
    echo "❌ 发现 $ISSUES 个问题，请参考上方信息修复"
fi

echo ""
