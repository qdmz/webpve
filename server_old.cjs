const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const querystring = require('querystring');

const PORT = 5000;
const HOST = '0.0.0.0';
const DIST_DIR = path.join(__dirname, 'dist');

// 数据持久化文件
const USERS_FILE = path.join(__dirname, 'data', 'users.json');
const NODES_FILE = path.join(__dirname, 'data', 'nodes.json');

// 确保 data 目录存在
if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'));
}

// 初始化数据文件
if (!fs.existsSync(USERS_FILE)) {
  fs.writeFileSync(USERS_FILE, '[]');
}
if (!fs.existsSync(NODES_FILE)) {
  fs.writeFileSync(NODES_FILE, '[]');
}

// MIME类型映射
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject',
};

function readJsonFile(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8'));
  } catch {
    return [];
  }
}

function writeJsonFile(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// 判断是否为API路径或静态资源
function isStaticAsset(url) {
  const staticExtensions = ['.js', '.css', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.woff', '.woff2', '.ttf', '.eot', '.json'];
  const urlExt = path.extname(url);
  return staticExtensions.includes(urlExt) || url.startsWith('/api/');
}

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  // API 路由
  if (pathname.startsWith('/api/users')) {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      const users = readJsonFile(USERS_FILE);
      if (req.method === 'GET') {
        res.end(JSON.stringify(users));
      } else if (req.method === 'POST') {
        try {
          const newUser = JSON.parse(body);
          newUser.id = Date.now().toString();
          users.push(newUser);
          writeJsonFile(USERS_FILE, users);
          res.statusCode = 201;
          res.end(JSON.stringify(newUser));
        } catch {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Invalid JSON' }));
        }
      } else if (req.method === 'DELETE') {
        const id = parsedUrl.query.id;
        if (!id) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Missing id' }));
          return;
        }
        const filtered = users.filter(u => u.id !== id);
        writeJsonFile(USERS_FILE, filtered);
        res.end(JSON.stringify({ success: true }));
      } else {
        res.statusCode = 405;
        res.end(JSON.stringify({ error: 'Method not allowed' }));
      }
    });
    return;
  }

  if (pathname.startsWith('/api/nodes')) {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      const nodes = readJsonFile(NODES_FILE);
      if (req.method === 'GET') {
        res.end(JSON.stringify(nodes));
      } else if (pathname.endsWith('/refresh') && req.method === 'POST') {
        // 手动更新节点数据：这里模拟从外部API拉取
        const fakeApiNodes = [
          { id: '1', ip: '192.168.1.101', status: 'online', type: 'pve' },
          { id: '2', ip: '192.168.1.102', status: 'offline', type: 'pve' }
        ];
        writeJsonFile(NODES_FILE, fakeApiNodes);
        res.end(JSON.stringify({ success: true, nodes: fakeApiNodes }));
      } else if (req.method === 'POST') {
        try {
          const newNode = JSON.parse(body);
          newNode.id = Date.now().toString();
          nodes.push(newNode);
          writeJsonFile(NODES_FILE, nodes);
          res.statusCode = 201;
          res.end(JSON.stringify(newNode));
        } catch {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Invalid JSON' }));
        }
      } else if (req.method === 'DELETE') {
        const id = parsedUrl.query.id;
        if (!id) {
          res.statusCode = 400;
          res.end(JSON.stringify({ error: 'Missing id' }));
          return;
        }
        const filtered = nodes.filter(n => n.id !== id);
        writeJsonFile(NODES_FILE, filtered);
        res.end(JSON.stringify({ success: true }));
      } else {
        res.statusCode = 405;
        res.end(JSON.stringify({ error: 'Method not allowed' }));
      }
    });
    return;
  }

  // 静态资源与SPA路由
  let filePath;
  if (isStaticAsset(req.url) || req.url.includes('.')) {
    filePath = path.join(DIST_DIR, pathname === '/' ? 'index.html' : pathname);
  } else {
    filePath = path.join(DIST_DIR, 'index.html');
    console.log(`[SPA Route] ${req.method} ${req.url} -> index.html`);
  }

  filePath = filePath.split('?')[0];
  const normalizedPath = path.normalize(filePath);
  if (!normalizedPath.startsWith(DIST_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  const ext = path.extname(filePath);
  const contentType = mimeTypes[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        console.log(`[404] ${req.method} ${req.url}`);
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><title>404</title></head><body><h1>404 - 页面未找到</h1></body></html>`);
      } else {
        console.error(`[Error] ${req.method} ${req.url}:`, err);
        res.writeHead(500);
        res.end('Internal Server Error');
      }
    } else {
      console.log(`[200] ${req.method} ${req.url}`);
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    }
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
  console.log(`Serving files from: ${DIST_DIR}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'production'}`);
});