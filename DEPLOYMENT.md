# PVE 管理系统部署指南

## 项目概述

本项目是一个基于 React 18 + TypeScript + Vite 的 PVE 虚拟机管理系统前端应用。

## 本地开发

### 启动开发服务器

```bash
pnpm install
pnpm dev
```

访问：http://localhost:5000

## 部署到生产环境

### 构建项目

```bash
pnpm build
```

这将：
1. 安装所有依赖
2. 使用 Vite 构建生产版本
3. 创建 `dist` 目录，包含所有静态文件
4. 自动生成测试页面（`simple.html`, `test.html`, `debug.html`）

### 启动生产服务

```bash
pnpm start
```

这将：
1. 检查 `dist` 目录是否存在
2. 切换到 `dist` 目录
3. 使用 Python HTTP Server 启动静态文件服务
4. 监听 5000 端口

### 环境变量

- `COZE_WORKSPACE_PATH`: 项目根目录（默认：当前目录）
- `DEPLOY_RUN_PORT`: 服务端口（默认：5000）

## 可访问的页面

部署成功后，以下页面可访问：

1. **主应用** - http://localhost:5000/
   - 完整的 PVE 管理系统前端应用

2. **简单测试页** - http://localhost:5000/simple.html
   - 最基础的 HTML 测试页面
   - 用于验证静态文件服务是否正常工作

3. **测试页面** - http://localhost:5000/test.html
   - 功能测试页面
   - 测试 JavaScript、CSS、Fetch API 等功能

4. **调试页面** - http://localhost:5000/debug.html
   - 系统诊断页面
   - 显示环境信息、功能检测结果、性能数据

## 技术栈

- **前端框架**: React 18.3.1
- **类型系统**: TypeScript 5.6.0
- **构建工具**: Vite 7.2.4
- **路由**: React Router 7.13.0
- **状态管理**: Zustand 5.0.10
- **UI 组件**: Radix UI
- **样式**: Tailwind CSS 3.4.17
- **HTTP 客户端**: Axios
- **Toast 通知**: Sonner

## 项目结构

```
workspace/projects/
├── src/
│   ├── components/       # React 组件
│   ├── pages/           # 页面组件
│   ├── stores/          # Zustand 状态管理
│   ├── utils/           # 工具函数
│   ├── types/           # TypeScript 类型定义
│   └── index.tsx        # 应用入口
├── backend/             # 后端 API 服务（可选）
├── dist/                # 构建输出目录
│   ├── index.html       # 主应用入口
│   ├── simple.html      # 简单测试页
│   ├── test.html        # 测试页面
│   ├── debug.html       # 调试页面
│   └── assets/          # 静态资源
├── scripts/
│   ├── build.sh         # 构建脚本
│   └── start.sh         # 启动脚本
├── .coze               # Coze CLI 配置
├── package.json
└── vite.config.ts
```

## 故障排查

### 页面无法访问

1. 检查服务是否正在运行：
   ```bash
   curl -I http://localhost:5000/
   ```

2. 检查 dist 目录是否存在：
   ```bash
   ls -la dist/
   ```

3. 查看服务日志：
   ```bash
   tail -f /app/work/logs/bypass/app.log
   ```

### 构建失败

1. 清除 node_modules 并重新安装：
   ```bash
   rm -rf node_modules pnpm-lock.yaml
   pnpm install
   ```

2. 检查 Node.js 版本：
   ```bash
   node --version  # 应该是 v24
   ```

### 5000 端口被占用

查找占用端口的进程：
```bash
ss -lptn 'sport = :5000'
```

杀死进程：
```bash
kill <PID>
```

## 外部部署 (FaaS)

当部署到 FaaS 环境时（如 Coze.site）：

1. 确保构建脚本 (`scripts/build.sh`) 正确生成了 `dist` 目录
2. 确保启动脚本 (`scripts/start.sh`) 从 `dist` 目录启动服务
3. 检查 `.coze` 文件中的 build 和 run 命令

### .coze 配置示例

```toml
[project]
entrypoint = "dist/index.html"
requires = ["nodejs-24"]

[dev]
build = ["bash", "./scripts/build.sh"]
run = ["pnpm", "run", "dev"]

[deploy]
build = ["bash", "./scripts/build.sh"]
run = ["bash", "./scripts/start.sh"]
```

## 性能优化建议

1. **启用 gzip 压缩**：在反向代理层面（如 Nginx）配置 gzip
2. **缓存静态资源**：为 `assets/` 目录设置长期缓存头
3. **CDN 加速**：将静态文件上传到 CDN
4. **代码分割**：Vite 默认已启用代码分割
5. **Tree shaking**：移除未使用的代码

## 安全建议

1. **HTTPS**：生产环境必须使用 HTTPS
2. **CORS**：正确配置跨域资源共享
3. **安全头**：设置 CSP、X-Frame-Options 等安全头
4. **环境变量**：敏感信息通过环境变量注入
5. **依赖审计**：定期检查依赖漏洞

## 更新日志

### 2026-01-28
- 优化构建脚本，自动创建测试页面
- 改进启动脚本，添加详细日志和错误处理
- 修复前端根元素 ID 不匹配问题
- 优化移动端响应式布局
- 切换静态文件服务器为 Python HTTP Server（更稳定）

### 2025-XX-XX
- 初始化项目
- 实现基础功能模块
- 集成 Radix UI 组件库
- 添加状态管理（Zustand）
