# PVE项目启动指南

## 启动服务

### 1. 启动后端服务（端口5001）
```bash
cd /root/CodeBuddy/pve/projects/backend
PORT=5001 pnpm start
```

### 2. 启动前端开发服务器（端口5000，带API代理）
```bash
cd /root/CodeBuddy/pve/projects
pnpm dev
```

## 一键启动脚本

创建启动脚本：
```bash
#!/bin/bash
# 启动后端服务
cd /root/CodeBuddy/pve/projects/backend
PORT=5001 pnpm start > backend.log 2>&1 &
BACKEND_PID=$!
echo "Backend started with PID: $BACKEND_PID"

# 启动前端服务
cd /root/CodeBuddy/pve/projects
pnpm dev > frontend.log 2>&1 &
FRONTEND_PID=$!
echo "Frontend started with PID: $FRONTEND_PID"

echo "PVE管理系统已启动"
echo "前端访问地址: http://localhost:5000"
echo "后端API地址: http://localhost:5001/api"
echo "按 Ctrl+C 停止服务"

# 停止函数
stop_services() {
    echo "正在停止服务..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

trap stop_services INT TERM
wait $BACKEND_PID $FRONTEND_PID
```

## 健康检查

### 检查后端服务
```bash
curl http://localhost:5001/api/health
```

### 检查前端API代理
```bash
curl http://localhost:5000/api/health
```

## 默认账户

- 管理员账户: admin@example.com / password123
- 普通用户: user@example.com / password123
- 注册新用户后可通过API或数据库添加管理员权限

## 常见问题

1. 如果端口被占用，先杀死相关进程：
```bash
pkill -f "node.*index.js"  # 杀死后端进程
pkill -f "vite"            # 杀死前端进程
```

2. 如果构建失败，清理缓存：
```bash
cd /root/CodeBuddy/pve/projects
rm -rf node_modules
pnpm install
cd backend
rm -rf node_modules dist
pnpm install
pnpm run build
```