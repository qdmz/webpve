# PVE虚拟机管理系统

一个功能完善的Proxmox VE虚拟机管理系统，提供用户管理、虚拟机全生命周期管理、API凭证管理和操作日志审计等功能。

## 技术栈

### 前端
- React 18 + TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- React Router
- Zustand (状态管理)
- React Query (数据获取)
- React Hook Form + Zod (表单验证)

### 后端
- Node.js + Express + TypeScript
- JWT认证
- Winston日志系统

## 项目结构

```
.
├── frontend/              # 前端应用
│   ├── src/
│   │   ├── components/    # React组件
│   │   ├── pages/         # 页面组件
│   │   ├── services/      # API服务
│   │   ├── store/         # 状态管理
│   │   ├── types/         # TypeScript类型
│   │   └── lib/           # 工具函数
│   └── package.json
├── backend/               # 后端API
│   ├── src/
│   │   ├── controllers/   # 控制器
│   │   ├── routes/        # 路由
│   │   ├── middleware/    # 中间件
│   │   ├── config/        # 配置
│   │   └── types/         # 类型定义
│   └── package.json
└── README.md
```

## 功能特性

### 已实现功能

#### 前端
- ✅ 用户认证系统（登录/注册）
- ✅ 响应式布局（侧边栏、顶部栏）
- ✅ 仪表盘页面（统计数据、资源监控）
- ✅ 虚拟机管理（列表、详情、创建向导）
- ✅ 用户管理（列表、搜索、筛选）
- ✅ API密钥管理
- ✅ 操作日志审计
- ✅ 用户设置（个人资料、安全设置、通知设置）
- ✅ 虚拟机操作（启动/停止/重启/暂停）
- ✅ 快照和备份管理界面

#### 后端
- ✅ Express API服务器
- ✅ JWT认证系统
- ✅ 路由结构
- ✅ 错误处理中间件
- ✅ 日志系统
- ✅ CORS支持

### 待实现功能

- 数据库集成（PostgreSQL + Prisma）
- PVE节点对接
- Web终端/VNC集成
- 防火墙规则管理
- 端口转发配置
- WebSocket实时监控
- 文件管理（SFTP）
- 实际的VM操作对接PVE API

## 快速开始

### 前置要求

- Node.js 18+
- pnpm 9+

### 安装依赖

#### 前端
```bash
pnpm install
```

#### 后端
```bash
cd backend
pnpm install
```

### 配置环境变量

#### 前端
创建 `.env` 文件：
```
VITE_API_URL=http://localhost:5000/api
```

#### 后端
复制 `.env.example` 到 `.env` 并修改配置：
```bash
cd backend
cp .env.example .env
```

### 运行项目

#### 前端（开发模式）
```bash
pnpm dev
```
前端将运行在 http://localhost:5000

#### 后端（开发模式）
```bash
cd backend
pnpm dev
```
后端API将运行在 http://localhost:5000

**注意**：前端和后端默认使用同一端口，实际部署时应使用不同端口或使用反向代理。

### 构建生产版本

#### 前端
```bash
pnpm build
pnpm start
```

#### 后端
```bash
cd backend
pnpm build
pnpm start
```

## API文档

### 认证接口

- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/profile` - 获取当前用户信息
- `PUT /api/auth/profile` - 更新用户信息
- `POST /api/auth/change-password` - 修改密码
- `POST /api/auth/logout` - 登出
- `POST /api/auth/refresh` - 刷新令牌

### 虚拟机接口

- `GET /api/vms` - 获取虚拟机列表
- `POST /api/vms` - 创建虚拟机
- `GET /api/vms/:id` - 获取虚拟机详情
- `PUT /api/vms/:id` - 更新虚拟机配置
- `DELETE /api/vms/:id` - 删除虚拟机
- `POST /api/vms/:id/start` - 启动虚拟机
- `POST /api/vms/:id/stop` - 停止虚拟机
- `POST /api/vms/:id/restart` - 重启虚拟机
- `POST /api/vms/:id/suspend` - 暂停虚拟机
- `POST /api/vms/:id/resume` - 恢复虚拟机

### 用户管理接口（管理员）

- `GET /api/users` - 获取用户列表
- `POST /api/users` - 创建用户
- `GET /api/users/:id` - 获取用户详情
- `PUT /api/users/:id` - 更新用户
- `DELETE /api/users/:id` - 删除用户

### 其他接口

- `GET /api/dashboard/stats` - 获取仪表盘统计数据
- `GET /api/api-keys` - 获取API密钥列表
- `POST /api/api-keys` - 创建API密钥
- `DELETE /api/api-keys/:id` - 删除API密钥
- `GET /api/logs` - 获取操作日志（管理员）

## 测试账号

### 管理员账号
- 邮箱：admin@example.com
- 密码：password123

### 普通用户
- 邮箱：user@example.com
- 密码：password123

**注意**：这些是示例账号，实际使用需要先注册。

## 开发指南

### 添加新页面

1. 在 `src/pages/` 目录创建新页面组件
2. 在 `src/App.tsx` 中添加路由配置
3. 如需认证，使用 `ProtectedRoute` 或 `AdminRoute` 包裹

### 添加新API端点

1. 在 `backend/src/routes/` 创建路由文件
2. 在 `backend/src/controllers/` 创建控制器
3. 在 `backend/src/index.ts` 注册路由

### 样式规范

- 使用 Tailwind CSS
- 使用 shadcn/ui 组件库
- 遵循组件复用原则

## 安全特性

- JWT令牌认证
- 密码bcrypt加密
- CORS保护
- Helmet安全头
- 速率限制（待实现）
- 输入验证（待实现）

## 部署

### Docker部署（待实现）

```bash
docker-compose up -d
```

### 手动部署

1. 构建前端和后端
2. 配置Nginx反向代理
3. 配置数据库
4. 启动服务

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT License
