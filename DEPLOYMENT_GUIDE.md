# 预览和部署指南

## 当前状态检查

### ✅ 服务状态
- **前端开发服务器**：运行中（Vite）
- **端口**：http://localhost:5000
- **进程ID**：608
- **状态**：✅ 正常运行

### 如何访问预览

#### 方式1：直接访问URL
在浏览器中打开以下地址：
```
http://localhost:5000
```

#### 方式2：使用IP地址
如果从其他设备访问，使用服务器的IP地址：
```
http://[服务器IP]:5000
```

## 预览功能说明

### 1. 登录页面
- 访问 `http://localhost:5000/login`
- 注册新账户或使用测试账户

### 2. 主要页面路由
```
/login          - 用户登录
/register       - 用户注册
/dashboard      - 仪表盘（需登录）
/vms            - 虚拟机列表
/vms/create     - 创建虚拟机
/vms/:id        - 虚拟机详情
/users          - 用户管理（管理员）
/settings       - 用户设置
/api-keys       - API密钥管理
/audit-logs     - 操作日志（管理员）
```

### 3. 测试账户

#### 注册新用户
1. 访问 `http://localhost:5000/register`
2. 填写用户名、邮箱、密码
3. 点击注册
4. 系统会自动登录

#### 手动创建管理员账户
由于后端使用内存存储，首次注册的用户默认为普通用户。如需管理员权限，可以：

**方式1：修改数据库（生产环境）**
- 在数据库中将用户role字段改为'admin'

**方式2：临时修改代码（开发环境）**
在 `backend/src/controllers/authController.ts` 中的 `register` 函数里，将：
```typescript
role: 'user',
```
改为：
```typescript
role: 'admin',
```

然后重启后端服务。

## 部署指南

### 前端部署（生产模式）

#### 1. 构建生产版本
```bash
cd /workspace/projects
pnpm build
```

构建产物会生成在 `dist/` 目录。

#### 2. 启动生产服务
```bash
cd /workspace/projects
pnpm start
```

#### 3. 使用Nginx反向代理（推荐）
```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /workspace/projects/dist;
    index index.html;

    # 前端静态文件
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 后端API代理
    location /api {
        proxy_pass http://localhost:5001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

### 后端部署

#### 1. 构建后端
```bash
cd /workspace/projects/backend
pnpm install
pnpm build
```

#### 2. 配置环境变量
```bash
cd /workspace/projects/backend
cp .env.example .env
# 编辑 .env 文件，配置数据库等信息
```

#### 3. 启动后端服务
```bash
cd /workspace/projects/backend
pnpm start
```

后端默认运行在端口5000，建议修改为其他端口（如5001）以避免冲突。

在 `backend/src/index.ts` 中修改：
```typescript
const PORT = process.env.PORT || 5001;
```

### Docker部署（推荐生产环境）

创建 `docker-compose.yml`：

```yaml
version: '3.8'

services:
  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    ports:
      - "80:80"
    depends_on:
      - backend

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://user:password@postgres:5432/pve
    depends_on:
      - postgres

  postgres:
    image: postgres:15
    environment:
      - POSTGRES_DB=pve
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

启动：
```bash
docker-compose up -d
```

## 常见问题

### 1. 页面无法访问
**症状**：浏览器显示连接被拒绝或超时

**解决方案**：
- 检查服务是否运行：`ss -lptn | grep 5000`
- 检查防火墙是否开放5000端口
- 确认使用正确的URL（http://localhost:5000）

### 2. 页面显示空白
**症状**：页面加载但内容为空白

**解决方案**：
- 打开浏览器开发者工具（F12）
- 查看Console标签的错误信息
- 清除浏览器缓存后重试
- 检查 `src/index.tsx` 文件是否存在

### 3. 登录失败
**症状**：点击登录后提示错误

**解决方案**：
- 确保后端服务正在运行
- 检查API地址配置（前端 `src/services/api.ts` 中的 `baseURL`）
- 查看后端日志：`cat /app/work/logs/bypass/app.log`
- 尝试注册新账户

### 4. 构建失败
**症状**：运行 `pnpm build` 时报错

**解决方案**：
- 确保所有依赖已安装：`pnpm install`
- 检查TypeScript错误：`pnpm ts-check`
- 清除缓存后重试：
  ```bash
  rm -rf node_modules dist .vite
  pnpm install
  pnpm build
  ```

### 5. 端口被占用
**症状**：启动服务时提示端口5000已被占用

**解决方案**：
- 查找占用端口的进程：`ss -lptn | grep 5000`
- 停止进程：`kill <进程ID>`
- 或修改端口配置

## 开发模式 vs 生产模式

### 开发模式
- 命令：`pnpm dev`
- 特点：热更新、错误提示、快速编译
- 用途：日常开发调试

### 生产模式
- 命令：
  - 构建：`pnpm build`
  - 启动：`pnpm start`
- 特点：优化打包、压缩资源、性能最佳
- 用途：生产环境部署

## 监控和日志

### 查看服务日志
```bash
# 应用日志
tail -f /app/work/logs/bypass/app.log

# 开发日志（如果配置了）
tail -f /app/work/logs/bypass/dev.log
```

### 查看进程
```bash
ps aux | grep vite
```

### 查看端口占用
```bash
ss -lptn | grep 5000
```

## 性能优化建议

1. **前端优化**
   - 启用代码分割
   - 使用CDN加速静态资源
   - 启用Gzip压缩

2. **后端优化**
   - 使用数据库连接池
   - 启用Redis缓存
   - 配置Nginx反向代理

3. **部署优化**
   - 使用Docker容器化
   - 配置负载均衡
   - 启用HTTPS

## 安全建议

1. 修改默认密码
2. 启用HTTPS
3. 配置防火墙规则
4. 定期更新依赖包
5. 启用日志审计
6. 配置速率限制

## 联系支持

如遇到其他问题，请：
1. 查看日志文件获取错误信息
2. 检查浏览器控制台错误
3. 确认所有依赖已正确安装
4. 尝试重启服务

---

**当前项目访问地址**：http://localhost:5000
**后端API地址**：http://localhost:5000/api（需自行启动后端服务）
**健康检查**：http://localhost:5000/health
