const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const path = require('path');

const app = express();
const PORT = 5000;

// API代理配置
app.use('/api', createProxyMiddleware({
  target: 'http://localhost:5001',
  changeOrigin: true,
  pathRewrite: {
    '^/api': '/api', // 将/api开头的路径重写到后端/api
  },
  onProxyReq: (proxyReq, req, res) => {
    console.log('Proxying request:', req.method, req.url);
  },
  onProxyRes: (proxyRes, req, res) => {
    console.log('Received response:', proxyRes.statusCode, req.url);
  },
  onError: (err, req, res) => {
    console.error('Proxy error:', err, req.url);
  }
}));

// 提供静态文件
app.use(express.static(path.join(__dirname, 'dist')));

// 处理SPA路由 - 将所有非API、非静态资源请求重定向到index.html
app.get(/^(?!\/api|\/assets|\/favicon\.ico).*$/, (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
  console.log(`Access the application at http://pve.hknas.ypvps.com:${PORT}`);
});