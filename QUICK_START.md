# 🚀 PVE虚拟机管理系统 - 快速开始

## 📍 当前状态

✅ **所有系统正常！** 预览地址：http://localhost:5000

## 🎯 立即体验

### 方式1：直接预览（推荐）
在浏览器中打开以下任意地址：

- **首页（自动跳转登录）**：http://localhost:5000
- **登录页面**：http://localhost:5000/login
- **注册页面**：http://localhost:5000/register

### 方式2：注册新用户
1. 访问：http://localhost:5000/register
2. 填写信息：
   - 用户名：任意
   - 邮箱：任意（如：user@example.com）
   - 密码：任意（至少6位）
3. 点击"注册"按钮
4. 自动登录到系统

## 📱 功能导航

登录后可以访问以下页面：

| 页面 | 路由 | 说明 |
|------|------|------|
| 仪表盘 | `/dashboard` | 查看统计数据、资源监控 |
| 虚拟机列表 | `/vms` | 查看和管理所有虚拟机 |
| 创建虚拟机 | `/vms/create` | 创建新的虚拟机实例 |
| 用户设置 | `/settings` | 修改个人资料和安全设置 |
| API密钥 | `/api-keys` | 管理API访问密钥 |

*注：用户管理和操作日志仅管理员可见*

## 🎨 界面预览

### 1. 登录/注册页面
- 现代化设计
- 渐变背景
- 表单验证

### 2. 仪表盘
- 统计卡片（用户数、VM数、节点状态）
- 资源使用率图表（CPU、内存、磁盘）
- 最近虚拟机列表
- 快捷操作入口

### 3. 虚拟机管理
- 卡片式虚拟机展示
- 状态筛选（运行中/已停止/已暂停）
- 快速操作按钮（启动/停止/重启）
- 搜索功能

### 4. 虚拟机详情
- 基本信息
- 资源配置
- 网络配置
- 终端/VNC界面（占位）
- 快照和备份（占位）

### 5. 创建向导
- 4步创建流程
  1. 基本信息（名称、节点）
  2. 资源配置（CPU、内存、磁盘）
  3. 系统配置（操作系统、网络）
  4. 确认创建

## 🔧 技术架构

### 前端
- **框架**：React 18 + TypeScript
- **构建**：Vite 7
- **样式**：Tailwind CSS + shadcn/ui
- **路由**：React Router 7
- **状态管理**：Zustand + React Query
- **表单**：React Hook Form + Zod

### 后端
- **框架**：Express + TypeScript
- **认证**：JWT + bcrypt
- **日志**：Winston
- **安全**：Helmet + CORS

## 📦 项目结构

```
/workspace/projects/
├── src/                    # 前端源码
│   ├── components/         # React组件
│   ├── pages/             # 页面组件
│   ├── services/          # API服务
│   ├── store/             # 状态管理
│   └── types/             # TypeScript类型
├── backend/               # 后端API
│   └── src/               # 后端源码
├── dist/                  # 构建产物
├── public/                # 静态资源
└── check-status.sh        # 状态检查脚本
```

## 🎯 开发命令

```bash
# 检查系统状态
./check-status.sh

# 启动开发服务器（热更新）
pnpm dev

# 构建生产版本
pnpm build

# 启动生产服务器
pnpm start

# 类型检查
pnpm ts-check

# 安装依赖
pnpm install
```

## 📝 开发说明

### 添加新页面
1. 在 `src/pages/` 创建页面组件
2. 在 `src/App.tsx` 添加路由
3. 如需认证，使用 `ProtectedRoute` 或 `AdminRoute`

### 添加新API
1. 在 `backend/src/routes/` 创建路由文件
2. 在 `backend/src/controllers/` 创建控制器
3. 在 `backend/src/index.ts` 注册路由

### 修改样式
- 使用 Tailwind CSS类名
- 参考 shadcn/ui组件库

## 🐛 常见问题

### Q: 页面无法访问？
**A:** 检查服务是否运行：
```bash
./check-status.sh
```

### Q: 页面显示空白？
**A:**
1. 打开浏览器开发者工具（F12）
2. 查看Console标签的错误信息
3. 清除浏览器缓存后重试

### Q: 登录失败？
**A:**
1. 确保注册了账户
2. 检查邮箱和密码是否正确
3. 查看浏览器控制台错误

### Q: 如何成为管理员？
**A:** 目前使用内存存储，首次注册的用户为普通用户。要成为管理员：
- 编辑 `backend/src/controllers/authController.ts`
- 将 `role: 'user'` 改为 `role: 'admin'`
- 重启后端服务

## 📚 相关文档

- [详细部署指南](./DEPLOYMENT_GUIDE.md)
- [项目总结](./PROJECT_SUMMARY.md)
- [完整设计文档](./tmp/pve_system_design.md)

## 🎉 开始使用

现在就访问 **http://localhost:5000** 开始体验吧！

1. 先注册一个账户
2. 登录系统
3. 查看仪表盘
4. 尝试创建虚拟机
5. 探索各种功能

---

**开发团队**：Vibe Coding
**技术支持**：查看项目文档或检查日志
