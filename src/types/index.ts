// 用户类型
export interface User {
  id: string;
  email: string;
  username: string;
  role: 'admin' | 'user';
  status: 'active' | 'inactive' | 'pending';
  vmQuota: number;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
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
  createdAt: string;
  updatedAt: string;
  lastBackupAt?: string;
}

// VM配置
export interface VMConfig {
  cpu: number;
  memory: number;
  disk: number;
  os: string;
  network: 'bridge' | 'nat';
}

// 快照类型
export interface Snapshot {
  id: string;
  vmId: string;
  name: string;
  description?: string;
  createdAt: string;
  size: number;
}

// 备份类型
export interface Backup {
  id: string;
  vmId: string;
  name: string;
  status: 'pending' | 'completed' | 'failed';
  size: number;
  createdAt: string;
}

// API密钥类型
export interface APIKey {
  id: string;
  name: string;
  key: string;
  permissions: string[];
  lastUsedAt?: string;
  expiresAt?: string;
  createdAt: string;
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
  createdAt: string;
}

// 防火墙规则类型
export interface FirewallRule {
  id: string;
  vmId: string;
  type: 'tcp' | 'udp' | 'icmp';
  port: string;
  action: 'accept' | 'reject' | 'drop';
  comment?: string;
  createdAt: string;
}

// 端口转发类型
export interface PortForward {
  id: string;
  vmId: string;
  externalPort: number;
  internalPort: number;
  protocol: 'tcp' | 'udp';
  enabled: boolean;
  createdAt: string;
}

// PVE节点类型
export interface PVENode {
  id: string;
  name: string;
  host: string;
  port: number;
  status: 'online' | 'offline';
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  vmCount: number;
  lastSyncAt?: string;
}

// 系统设置类型
export interface SystemSettings {
  id: string;
  defaultVMQuota: number;
  allowUserRegistration: boolean;
  emailNotificationsEnabled: boolean;
  maxVMCPUCores: number;
  maxVMMemoryGB: number;
  maxVMDiskGB: number;
}

// 认证响应类型
export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: User;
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
