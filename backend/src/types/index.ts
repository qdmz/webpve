// 用户类型
export interface User {
  id: string;
  email: string;
  username: string;
  role: 'admin' | 'user';
  status: 'active' | 'inactive' | 'pending';
  vmQuota: number;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
  emailVerified: boolean;
}

// 虚拟机类型
export interface VirtualMachine {
  id: string;
  name: string;
  nodeId: string;
  userId: string;
  status: 'running' | 'stopped' | 'paused';
  cpu: number;
  memory: number;
  disk: number;
  ip?: string;
  os: string;
  createdAt: Date;
  updatedAt: Date;
  lastBackupAt?: Date;
}

// VM配置
export interface VMConfig {
  cpu: number;
  memory: number;
  disk: number;
  os: string;
  network: 'bridge' | 'nat';
}

// API密钥类型
export interface APIKey {
  id: string;
  name: string;
  key: string;
  permissions: string[];
  lastUsedAt?: Date;
  expiresAt?: Date;
  createdAt: Date;
}

// 操作日志类型
export interface AuditLog {
  id: string;
  userId: string;
  username: string;
  action: string;
  target: string;
  details?: string;
  status: 'success' | 'failed';
  ipAddress: string;
  userAgent: string;
  createdAt: Date;
}

// 统计数据类型
export interface DashboardStats {
  totalUsers: number;
  totalVMs: number;
  onlineVMs: number;
  totalNodes: number;
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
}

// 认证请求类型
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

// 认证响应类型
export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: User;
}
