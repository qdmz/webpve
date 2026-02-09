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
const VMS_FILE = path.join(__dirname, 'data', 'vms.json');
const AUDIT_LOGS_FILE = path.join(__dirname, 'data', 'audit_logs.json');
const API_KEYS_FILE = path.join(__dirname, 'data', 'api_keys.json');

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
// 专门处理 nodes 数据的读写函数
function readNodes() {
  return readJsonFile(NODES_FILE);
}
function writeNodes(nodes) {
  writeJsonFile(NODES_FILE, nodes);
}

// 判断是否为API路径或静态资源
function isStaticAsset(url) {
  const staticExtensions = ['.js', '.css', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.woff', '.woff2', '.ttf', '.eot', '.json'];
  const urlExt = path.extname(url);
  return staticExtensions.includes(urlExt);
}

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  // 1. /api/auth/login (POST, 返回 mock token)
  if (pathname === '/api/auth/login') {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }
    if (req.method === 'POST') {
      let body = '';
      req.on('data', chunk => { body += chunk; });
      req.on('end', () => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        try {
          const { email, password } = JSON.parse(body);
          const users = readJsonFile(USERS_FILE);
          const user = users.find(u => u.email === email && u.password === password);
          if (user) {
            const { password, ...userWithoutPassword } = user;
            res.end(JSON.stringify({ 
              success: true, 
              data: { 
                user: userWithoutPassword, 
                accessToken: 'mock-jwt-token-' + user.id 
              } 
            }));
          } else {
            res.statusCode = 401;
            res.end(JSON.stringify({ success: false, message: 'Invalid credentials' }));
          }
        } catch (e) {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, message: 'Invalid JSON' }));
        }
      });
      return;
    }
  }

  // 2. /api/nodes (GET, POST, PUT, DELETE，使用 readNodes/writeNodes，CORS 处理)
  if (pathname === '/api/nodes' || pathname.startsWith('/api/nodes/')) {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      const nodes = readNodes();
      if (req.method === 'GET') {
        res.end(JSON.stringify({ success: true, data: nodes }));
      } else if (req.method === 'POST') {
        try {
          const newNode = JSON.parse(body);
          newNode.id = Date.now().toString();
          nodes.push(newNode);
          writeNodes(nodes);
          res.statusCode = 201;
          res.end(JSON.stringify({ success: true, data: newNode }));
        } catch {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, message: 'Invalid JSON' }));
        }
      } else if (req.method === 'PUT') {
        try {
          const updatedNode = JSON.parse(body);
          const index = nodes.findIndex(n => n.id === updatedNode.id);
          if (index !== -1) {
            nodes[index] = { ...nodes[index], ...updatedNode };
            writeNodes(nodes);
            res.end(JSON.stringify({ success: true, data: nodes[index] }));
          } else {
            res.statusCode = 404;
            res.end(JSON.stringify({ success: false, message: 'Node not found' }));
          }
        } catch {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, message: 'Invalid JSON' }));
        }
      } else if (req.method === 'DELETE') {
        const id = parsedUrl.query.id || parsedUrl.pathname.split('/').pop();
        if (!id) {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, message: 'Missing id' }));
          return;
        }
        const filtered = nodes.filter(n => n.id !== id);
        writeNodes(filtered);
        res.end(JSON.stringify({ success: true, message: 'Node deleted successfully' }));
      } else {
        res.statusCode = 405;
        res.end(JSON.stringify({ error: 'Method not allowed' }));
      }
    });
    return;
  }

  // 3. /api/vms (GET, POST, DELETE)
  if (pathname === '/api/vms' || pathname.startsWith('/api/vms/')) {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      const vms = readJsonFile(VMS_FILE);
      if (req.method === 'GET') {
        res.end(JSON.stringify({ success: true, data: vms }));
      } else if (req.method === 'POST') {
        try {
          const newVm = JSON.parse(body);
          if (!newVm.name || !newVm.nodeId) {
            res.statusCode = 400;
            res.end(JSON.stringify({ success: false, message: '缺少必要字段: name 和 nodeId' }));
            return;
          }
          newVm.id = Date.now().toString();
          vms.push(newVm);
          writeJsonFile(VMS_FILE, vms);
          res.statusCode = 201;
          res.end(JSON.stringify({ success: true, data: newVm, message: '虚拟机创建成功' }));
        } catch {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, message: '无效的 JSON 数据' }));
        }
      } else if (req.method === 'DELETE') {
        // 支持 /api/vms/:id 与 ?id=xxx
        let id = parsedUrl.query.id;
        if (!id && pathname.split('/').length >= 4) {
          id = pathname.split('/')[3];
        }
        if (!id) {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, message: '缺少虚拟机 ID' }));
          return;
        }
        const filtered = vms.filter(vm => vm.id !== id);
        if (filtered.length === vms.length) {
          res.statusCode = 404;
          res.end(JSON.stringify({ success: false, message: '虚拟机未找到' }));
          return;
        }
        writeJsonFile(VMS_FILE, filtered);
        res.end(JSON.stringify({ success: true, message: '虚拟机删除成功' }));
      } else {
        res.statusCode = 405;
        res.end(JSON.stringify({ success: false, message: '方法不允许' }));
      }
    });
    return;
  }

  // 4. /api/users (GET, POST, DELETE，字段映射 role)
  if (pathname === '/api/users' || pathname.startsWith('/api/users/')) {
    // CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
      res.writeHead(200);
      res.end();
      return;
    }
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      const users = readJsonFile(USERS_FILE);
      if (req.method === 'GET') {
        const usersFormatted = users.map(u => ({
          id: u.id,
          username: u.email ? u.email.split('@')[0] : '',
          email: u.email || '',
          role: u.role || 'user',
          status: 'active',
          vmQuota: 1,
          createdAt: u.id ? new Date(parseInt(u.id)).toISOString() : new Date().toISOString(),
          lastLoginAt: u.lastLoginAt || null
        }));
        res.end(JSON.stringify({ success: true, data: usersFormatted }));
      } else if (req.method === 'POST') {
        try {
          const newUser = JSON.parse(body);
          if (!newUser.email) {
            res.statusCode = 400;
            res.end(JSON.stringify({ success: false, message: '邮箱不能为空' }));
            return;
          }
          newUser.id = Date.now().toString();
          // 自动生成 username
          if (!newUser.username) {
            newUser.username = newUser.email.split('@')[0];
          }
          // 默认角色
          if (!newUser.role) {
            if (users.length === 0 || newUser.email === 'admin@example.com') {
              newUser.role = 'admin';
            } else {
              newUser.role = 'user';
            }
          }
          users.push(newUser);
          writeJsonFile(USERS_FILE, users);
          res.statusCode = 201;
          res.end(JSON.stringify({ success: true, data: newUser, message: '用户创建成功' }));
        } catch {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, message: '无效的 JSON 数据' }));
        }
      } else if (req.method === 'DELETE') {
        let id = parsedUrl.query.id;
        if (!id && pathname.split('/').length >= 4) {
          id = pathname.split('/')[3];
        }
        if (!id) {
          res.statusCode = 400;
          res.end(JSON.stringify({ success: false, message: '缺少用户 ID' }));
          return;
        }
        const filtered = users.filter(u => u.id !== id);
        if (filtered.length === users.length) {
          res.statusCode = 404;
          res.end(JSON.stringify({ success: false, message: '用户未找到' }));
          return;
        }
        writeJsonFile(USERS_FILE, filtered);
        res.end(JSON.stringify({ success: true, message: '用户删除成功' }));
      } else {
        res.statusCode = 405;
        res.end(JSON.stringify({ success: false, message: '方法不允许' }));
      }
    });
    return;
  }

  // 静态资源与SPA路由逻辑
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

// 简易 WebSocket 占位处理（避免前端连接报错）
server.on('upgrade', (req, socket, head) => {
  const pathname = url.parse(req.url).pathname;
  if (pathname.startsWith('/ws/vnc') || pathname.startsWith('/ws/terminal')) {
    // 返回 101 Switching Protocols 但不实现数据通信
    socket.write('HTTP/1.1 101 Switching Protocols\r\n' +
                 'Upgrade: websocket\r\n' +
                 'Connection: Upgrade\r\n' +
                 '\r\n');
    // 可选：立即关闭或保持空连接
    setTimeout(() => { socket.end(); }, 1000);
  } else {
    socket.destroy();
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
  console.log(`Serving files from: ${DIST_DIR}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'production'}`);
});