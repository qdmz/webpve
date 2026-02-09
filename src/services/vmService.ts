import api from './api';
import { VirtualMachine, VMConfig, Snapshot, Backup, DashboardStats } from '../types';

export const vmService = {
  // 获取虚拟机列表
  getVMs: async (): Promise<VirtualMachine[]> => {
    const response = await api.get<VirtualMachine[]>('/vms');
    return response.data;
  },

  // 获取单个虚拟机
  getVM: async (id: string): Promise<VirtualMachine> => {
    const response = await api.get<VirtualMachine>(`/vms/${id}`);
    return response.data;
  },

  // 创建虚拟机
  createVM: async (config: VMConfig): Promise<VirtualMachine> => {
    const response = await api.post<VirtualMachine>('/vms', config);
    return response.data;
  },

  // 更新虚拟机配置
  updateVM: async (id: string, config: Partial<VMConfig>): Promise<VirtualMachine> => {
    const response = await api.put<VirtualMachine>(`/vms/${id}`, config);
    return response.data;
  },

  // 删除虚拟机
  deleteVM: async (id: string): Promise<void> => {
    await api.delete(`/vms/${id}`);
  },

  // 启动虚拟机
  startVM: async (id: string): Promise<void> => {
    await api.post(`/vms/${id}/start`);
  },

  // 停止虚拟机
  stopVM: async (id: string): Promise<void> => {
    await api.post(`/vms/${id}/stop`);
  },

  // 重启虚拟机
  restartVM: async (id: string): Promise<void> => {
    await api.post(`/vms/${id}/restart`);
  },

  // 暂停虚拟机
  suspendVM: async (id: string): Promise<void> => {
    await api.post(`/vms/${id}/suspend`);
  },

  // 恢复虚拟机
  resumeVM: async (id: string): Promise<void> => {
    await api.post(`/vms/${id}/resume`);
  },

  // 创建快照
  createSnapshot: async (vmId: string, name: string, description?: string): Promise<Snapshot> => {
    const response = await api.post<Snapshot>(`/vms/${vmId}/snapshot`, {
      name,
      description,
    });
    return response.data;
  },

  // 恢复快照
  restoreSnapshot: async (vmId: string, snapshotId: string): Promise<void> => {
    await api.post(`/vms/${vmId}/snapshot/${snapshotId}/restore`);
  },

  // 删除快照
  deleteSnapshot: async (vmId: string, snapshotId: string): Promise<void> => {
    await api.delete(`/vms/${vmId}/snapshot/${snapshotId}`);
  },

  // 创建备份
  createBackup: async (vmId: string, name: string): Promise<Backup> => {
    const response = await api.post<Backup>(`/vms/${vmId}/backup`, { name });
    return response.data;
  },

  // 获取仪表盘统计数据
  getDashboardStats: async (): Promise<DashboardStats> => {
    const response = await api.get<DashboardStats>('/dashboard/stats');
    return response.data;
  },
};
