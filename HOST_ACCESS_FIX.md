# 🔧 主机访问限制问题已修复

## 问题描述
之前遇到错误：
```
Blocked request. This host ("0pj3pwm7.function.coze-coding.bytedance.net") is not allowed.
To allow this host, add "0pj3pwm7.function.coze-coding.bytedance.net" to `preview.allowedHosts` in vite.config.js.
```

## 解决方案
已修改 `vite.config.ts`，添加了 `preview.allowedHosts` 配置，允许以下主机访问：
- `.coze-coding.bytedance.net`
- `localhost`
- `127.0.0.1`
- `.function.coze-coding.bytedance.net`

## 当前配置
```typescript
preview: {
  port: 5000,
  host: '0.0.0.0',
  allowedHosts: [
    '.coze-coding.bytedance.net',
    'localhost',
    '127.0.0.1',
    '.function.coze-coding.bytedance.net',
  ],
}
```

## 服务状态
✅ 服务已重启
✅ 端口5000监听中
✅ 配置已生效

## 可访问地址
现在可以通过以下地址访问系统：

### 本地访问
- http://localhost:5000
- http://127.0.0.1:5000

### 外网访问（如果配置了端口转发）
- 通过你提供的域名（如：0pj3pwm7.function.coze-coding.bytedance.net）
- 或其他.coze-coding.bytedance.net子域名

### 局域网访问
- http://9.129.252.162:5000
- http://169.254.101.76:5000

## 验证方法
运行以下命令检查服务状态：
```bash
curl -I http://localhost:5000
```

应该返回 `HTTP/1.1 200 OK`

## 如需添加更多域名
编辑 `vite.config.ts`，在 `allowedHosts` 数组中添加新的域名：

```typescript
allowedHosts: [
  '.coze-coding.bytedance.net',
  'localhost',
  '127.0.0.1',
  '.function.coze-coding.bytedance.net',
  'your-custom-domain.com',  // 添加你的域名
  '.your-domain.com',        // 支持通配符
],
```

然后重启服务：
```bash
pnpm dev
```

## 生产环境部署
如果要部署到生产环境，建议：

1. 使用 `pnpm build` 构建生产版本
2. 使用 `pnpm start` 启动生产服务器
3. 使用Nginx等反向代理
4. 配置SSL证书启用HTTPS

示例Nginx配置：
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 故障排除
如果仍然无法访问：

1. **检查服务状态**
   ```bash
   ./check-status.sh
   ```

2. **检查端口占用**
   ```bash
   ss -lptn | grep 5000
   ```

3. **查看日志**
   ```bash
   tail -n 50 /app/work/logs/bypass/dev.log
   ```

4. **重启服务**
   ```bash
   pnpm dev
   ```

## 技术说明
Vite的`preview`模式默认有安全限制，只允许`localhost`访问。在生产环境或需要外网访问时，需要显式配置`allowedHosts`。

允许所有主机（不推荐生产环境）：
```typescript
allowedHosts: true  // 允许所有主机（仅用于开发）
```

推荐使用域名通配符：
```typescript
allowedHosts: [
  '.yourdomain.com',  // 允许所有 yourdomain.com 的子域名
]
```

---

**问题已解决！** 现在可以通过各种地址访问你的PVE管理系统了。🎉
