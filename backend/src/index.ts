import express, { Request, Response, NextFunction } from 'express';

// 扩展Express Request类型
interface CustomRequest extends Request {
  user?: {
    id: string;
    email: string;
    username: string;
    role: string;
  };
}

// 类型扩展全局变量
declare global {
  var users: any[];
  var apiKeys: any[];
  var auditLogs: any[];
}

export {};
import cors from 'cors';
import http from 'http';
import { Server as SocketServer } from 'socket.io';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

// 内存存储


global.users = [
  {
    id: '1',
    email: 'admin@example.com',
    username: 'admin',
    password: '$2a$10$4KfkVo5ktRL7vWcHVIV5aOT5KG7gi8uMNqR4zWOX4bLunzUKxG1WG', // password123 hashed
    role: 'ADMIN',
    status: 'active',
    vmQuota: 100,
    emailVerified: true,
    createdAt: new Date(),
  },
  {
    id: '2',
    email: 'user@example.com',
    username: 'user',
    password: '$2a$10$4KfkVo5ktRL7vWcHVIV5aOT5KG7gi8uMNqR4zWOX4bLunzUKxG1WG', // password123 hashed
    role: 'USER',
    status: 'active',
    vmQuota: 10,
    emailVerified: true,
    createdAt: new Date(),
  },
];

const vms: any[] = [
  {
    id: 'vm-1',
    userId: '1',
    name: 'Production Server',
    description: 'Main production server',
    nodeId: 'node-1',
    cores: 8,
    memory: 16384,
    disk: 500,
    status: 'RUNNING',
    osType: 'linux',
    osVersion: 'Ubuntu 22.04',
    vncPort: 5900,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'vm-2',
    userId: '1',
    name: 'Development VM',
    description: 'Development environment',
    nodeId: 'node-2',
    cores: 4,
    memory: 8192,
    disk: 200,
    status: 'STOPPED',
    osType: 'linux',
    osVersion: 'Ubuntu 22.04',
    vncPort: 5901,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'vm-3',
    userId: '2',
    name: 'Personal VM',
    description: 'Personal workspace',
    nodeId: 'node-1',
    cores: 2,
    memory: 4096,
    disk: 100,
    status: 'RUNNING',
    osType: 'linux',
    osVersion: 'Ubuntu 22.04',
    vncPort: 5902,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const nodes: any[] = [
  {
    id: 'node-1',
    name: 'pve-node-01',
    ip: '192.168.1.101',
    status: 'ONLINE',
    cpuUsage: 45,
    memoryUsage: 60,
    diskUsage: 55,
    cores: 32,
    totalMemory: 128 * 1024,
    totalDisk: 2000,
  },
  {
    id: 'node-2',
    name: 'pve-node-02',
    ip: '192.168.1.102',
    status: 'ONLINE',
    cpuUsage: 35,
    memoryUsage: 70,
    diskUsage: 45,
    cores: 32,
    totalMemory: 128 * 1024,
    totalDisk: 2000,
  },
];

const snapshots: any[] = [
  {
    id: 'snap-1',
    vmId: 'vm-1',
    name: 'Before Update',
    description: 'Snapshot before system update',
    createdAt: new Date(Date.now() - 86400000),
    size: 1024 * 1024 * 1024 * 120,
  },
];

const backups: any[] = [];
const firewallRules: any[] = [
  {
    id: 'fw-1',
    vmId: 'vm-1',
    type: 'INPUT',
    action: 'ACCEPT',
    protocol: 'tcp',
    source: '0.0.0.0/0',
    dport: '80,443',
    enabled: true,
    createdAt: new Date(),
  },
];
const portForwards: any[] = [];
const apiKeys: any[] = [];
const auditLogs: any[] = [];

const app = express();
const server = http.createServer(app);
const io = new SocketServer(server, {
  cors: { origin: '*' },
});

app.use(cors({
  origin: '*',
  credentials: true
}));
app.use(express.json());

// Auth middleware
const authMiddleware = (req: any, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'No token' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret') as any;
    const user = (global as any).users?.find((u: any) => u.id === decoded.userId);
    if (!user) {
      return res.status(401).json({ success: false, error: 'User not found' });
    }
    (req as CustomRequest).user = { id: user.id, email: user.email, username: user.username, role: user.role };
    next();
  } catch (error) {
    res.status(401).json({ success: false, error: 'Invalid token' });
  }
};

// Auth routes
app.post('/api/auth/register', async (req, res) => {
  const { email, username, password } = req.body;
  if ((global as any).users?.find((u: any) => u.email === email)) {
    return res.status(409).json({ success: false, error: 'Email exists' });
  }
  const hashedPassword = await bcrypt.hash(password, 10);
  const user = {
    id: String(Date.now()),
    email,
    username,
    password: hashedPassword,
    role: 'USER',
    status: 'active',
    vmQuota: 10,
    createdAt: new Date(),
  };
  (global as any).users?.push(user);
  res.status(201).json({
    success: true,
    data: { user: { id: user.id, email: user.email, username: user.username, role: user.role } },
  });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, username, password } = req.body;
  const user = (global as any).users?.find((u: any) => u.email === email || u.username === username);
  if (!user) {
    return res.status(401).json({ success: false, error: 'Invalid credentials' });
  }
  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    return res.status(401).json({ success: false, error: 'Invalid credentials' });
  }
  const accessToken = jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'dev-secret',
    { expiresIn: '7d' }
  );
  res.json({
    success: true,
    data: {
      user: { id: user.id, email: user.email, username: user.username, role: user.role },
      accessToken,
    },
  });
});

// Protected routes
app.get('/api/auth/me', authMiddleware, (req: any, res) => {
  const user = (global as any).users?.find((u: any) => u.id === (req as CustomRequest).user?.id);
  res.json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        vmQuota: user.vmQuota,
      },
    },
  });
});

// VM routes
app.get('/api/vms', authMiddleware, (req: any, res) => {
  const isAdmin = (req as CustomRequest).user?.role === 'ADMIN';
  const userVMs = isAdmin ? vms : vms.filter((vm: any) => vm.userId === (req as CustomRequest).user?.id);
  res.json({ success: true, data: { vms: userVMs } });
});

app.post('/api/vms', authMiddleware, (req, res) => {
  const newVM = {
    id: 'vm-' + Date.now(),
    userId: (req as CustomRequest).user?.id as string,
    ...req.body,
    status: 'CREATING',
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  vms.push(newVM);
  res.status(201).json({ success: true, data: { vm: newVM } });
});

app.get('/api/vms/:id', authMiddleware, (req, res) => {
  const vm = vms.find((v: any) => v.id === req.params.id);
  if (!vm) return res.status(404).json({ success: false, error: 'Not found' });
  res.json({ success: true, data: { vm } });
});

app.put('/api/vms/:id', authMiddleware, (req, res) => {
  const index = vms.findIndex((v: any) => v.id === req.params.id);
  if (index === -1) return res.status(404).json({ success: false, error: 'Not found' });
  vms[index] = { ...vms[index], ...req.body, updatedAt: new Date() };
  res.json({ success: true, data: { vm: vms[index] } });
});

app.delete('/api/vms/:id', authMiddleware, (req, res) => {
  const index = vms.findIndex((v: any) => v.id === req.params.id);
  if (index === -1) return res.status(404).json({ success: false, error: 'Not found' });
  vms.splice(index, 1);
  res.json({ success: true, message: 'Deleted' });
});

// VM operations
app.post('/api/vms/:id/start', authMiddleware, (req: any, res) => {
  const vm = vms.find((v: any) => v.id === req.params.id);
  if (vm) vm.status = 'RUNNING';
  res.json({ success: true, data: { vm } });
});

app.post('/api/vms/:id/stop', authMiddleware, (req, res) => {
  const vm = vms.find((v: any) => v.id === req.params.id);
  if (vm) vm.status = 'STOPPED';
  res.json({ success: true, data: { vm } });
});

app.post('/api/vms/:id/restart', authMiddleware, (req, res) => {
  const vm = vms.find((v: any) => v.id === req.params.id);
  if (vm) vm.status = 'RUNNING';
  res.json({ success: true, data: { vm } });
});

// Nodes routes
app.get('/api/nodes', authMiddleware, (req, res) => {
  res.json({ success: true, data: { nodes } });
});

app.get('/api/nodes/:id', authMiddleware, (req, res) => {
  const node = nodes.find((n: any) => n.id === req.params.id);
  if (!node) return res.status(404).json({ success: false, error: 'Not found' });
  res.json({ success: true, data: { node } });
});

// Snapshots
app.get('/api/vms/:id/snapshots', authMiddleware, (req, res) => {
  const vmSnapshots = snapshots.filter((s: any) => s.vmId === req.params.id);
  res.json({ success: true, data: { snapshots: vmSnapshots } });
});

app.post('/api/vms/:id/snapshots', authMiddleware, (req, res) => {
  const snapshot = {
    id: 'snap-' + Date.now(),
    vmId: req.params.id,
    ...req.body,
    createdAt: new Date(),
    size: 1024 * 1024 * 1024,
  };
  snapshots.push(snapshot);
  res.json({ success: true, data: { snapshot } });
});

// Snapshot routes (singular for compatibility)
app.post('/api/vms/:id/snapshot', authMiddleware, (req, res) => {
  const snapshot = {
    id: 'snap-' + Date.now(),
    vmId: req.params.id,
    ...req.body,
    createdAt: new Date(),
    size: 1024 * 1024 * 1024,
  };
  snapshots.push(snapshot);
  res.json({ success: true, data: { snapshot } });
});

app.post('/api/vms/:id/snapshot/:snapshotId/restore', authMiddleware, (req, res) => {
  res.json({ success: true, message: 'Snapshot restored' });
});

app.delete('/api/vms/:id/snapshot/:snapshotId', authMiddleware, (req, res) => {
  const index = snapshots.findIndex((s: any) => s.id === req.params.snapshotId && s.vmId === req.params.id);
  if (index !== -1) {
    snapshots.splice(index, 1);
  }
  res.json({ success: true, message: 'Snapshot deleted' });
});

// Backup routes
app.get('/api/vms/:id/backups', authMiddleware, (req, res) => {
  const vmBackups = backups.filter((b: any) => b.vmId === req.params.id);
  res.json({ success: true, data: { backups: vmBackups } });
});

app.post('/api/vms/:id/backup', authMiddleware, (req, res) => {
  const backup = {
    id: 'backup-' + Date.now(),
    vmId: req.params.id,
    ...req.body,
    createdAt: new Date(),
    size: 0,
    status: 'running'
  };
  backups.push(backup);
  res.json({ success: true, data: { backup } });
});

app.post('/api/backups/:id/restore', authMiddleware, (req, res) => {
  res.json({ success: true, message: 'Backup restored' });
});

app.delete('/api/backups/:id', authMiddleware, (req, res) => {
  const index = backups.findIndex((b: any) => b.id === req.params.id);
  if (index !== -1) {
    backups.splice(index, 1);
  }
  res.json({ success: true, message: 'Backup deleted' });
});

// Firewall rules
app.get('/api/vms/:id/firewall/rules', authMiddleware, (req, res) => {
  const rules = firewallRules.filter((r: any) => r.vmId === req.params.id);
  res.json({ success: true, data: { rules } });
});

app.post('/api/vms/:id/firewall/rules', authMiddleware, (req, res) => {
  const rule = {
    id: 'fw-' + Date.now(),
    vmId: req.params.id,
    ...req.body,
    enabled: true,
    createdAt: new Date(),
  };
  firewallRules.push(rule);
  res.json({ success: true, data: { rule } });
});

// Port forwards
app.get('/api/vms/:id/port-forward', authMiddleware, (req, res) => {
  const forwards = portForwards.filter((f: any) => f.vmId === req.params.id);
  res.json({ success: true, data: { forwards } });
});

app.post('/api/vms/:id/port-forward', authMiddleware, (req, res) => {
  const forward = {
    id: 'pf-' + Date.now(),
    vmId: req.params.id,
    ...req.body,
    enabled: true,
    createdAt: new Date(),
  };
  portForwards.push(forward);
  res.json({ success: true, data: { forward } });
});

// Dashboard stats
app.get('/api/dashboard/stats', authMiddleware, (req, res) => {
  const totalVMs = vms.length;
  const onlineVMs = vms.filter(vm => vm.status === 'RUNNING').length;
  const stoppedVMs = vms.filter(vm => vm.status === 'STOPPED').length;
  const pausedVMs = vms.filter(vm => vm.status === 'PAUSED').length;
  
  const totalCPU = nodes.reduce((sum, node) => sum + node.cores, 0);
  const usedCPU = nodes.reduce((sum, node) => sum + (node.cores * node.cpuUsage / 100), 0);
  const totalMemory = nodes.reduce((sum, node) => sum + node.totalMemory, 0);
  const usedMemory = nodes.reduce((sum, node) => sum + (node.totalMemory * node.memoryUsage / 100), 0);
  const totalDisk = nodes.reduce((sum, node) => sum + node.totalDisk, 0);
  const usedDisk = nodes.reduce((sum, node) => sum + (node.totalDisk * node.diskUsage / 100), 0);
  
  res.json({
    success: true,
    data: {
      totalUsers: (global as any).users?.length || 0,
      totalVMs,
      onlineVMs,
      stoppedVMs,
      pausedVMs,
      totalNodes: nodes.length,
      cpuUsage: Math.round(usedCPU / totalCPU * 100),
      memoryUsage: Math.round(usedMemory / totalMemory * 100),
      diskUsage: Math.round(usedDisk / totalDisk * 100),
      recentActivity: auditLogs.slice(-10)
    }
  });
});

// API Keys routes
app.get('/api/api-keys', authMiddleware, (req, res) => {
  res.json({
    success: true,
    data: {
      apiKeys: apiKeys.filter(key => key.userId === (req as CustomRequest).user?.id)
    }
  });
});

app.post('/api/api-keys', authMiddleware, (req, res) => {
  const newKey = {
    id: 'key-' + Date.now(),
    userId: (req as CustomRequest).user?.id as string,
    ...req.body,
    createdAt: new Date(),
    lastUsed: null
  };
  apiKeys.push(newKey);
  res.status(201).json({
    success: true,
    data: { apiKey: newKey }
  });
});

app.delete('/api/api-keys/:id', authMiddleware, (req, res) => {
  const index = apiKeys.findIndex(key => key.id === req.params.id && key.userId === (req as CustomRequest).user?.id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: 'API key not found' });
  }
  apiKeys.splice(index, 1);
  res.json({ success: true, message: 'API key deleted' });
});

// Audit logs (admin only)
app.get('/api/logs', authMiddleware, (req: any, res) => {
  if ((req as CustomRequest).user?.role !== 'ADMIN') {
    return res.status(403).json({ success: false, error: 'Forbidden' });
  }
  
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  
  const paginatedLogs = auditLogs.slice(startIndex, endIndex);
  
  res.json({
    success: true,
    data: {
      logs: paginatedLogs,
      total: auditLogs.length,
      page,
      totalPages: Math.ceil(auditLogs.length / limit)
    }
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', port: PORT });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Not found' });
});

// Error handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

// WebSocket
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('join-room', (vmId: string) => {
    socket.join(vmId);
    console.log(`Socket ${socket.id} joined VM ${vmId}`);
  });

  socket.on('vnc-message', (data: any) => {
    socket.to(data.vmId).emit('vnc-message', data);
  });

  socket.on('ssh-message', (data: any) => {
    socket.to(data.vmId).emit('ssh-message', data);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Periodically push stats
setInterval(() => {
  nodes.forEach((node) => {
    node.cpuUsage = Math.max(10, Math.min(95, node.cpuUsage + (Math.random() - 0.5) * 10));
    node.memoryUsage = Math.max(30, Math.min(90, node.memoryUsage + (Math.random() - 0.5) * 5));
  });

  io.emit('node-stats', nodes);
}, 5000);

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 5001;
server.listen(PORT, () => {
  const actualPort = (server.address() as any).port;
  console.log(`Server running on port ${actualPort}`);
});
