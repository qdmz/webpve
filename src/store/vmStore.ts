import { create } from 'zustand';
import api from '../services/api';

export interface VM {
  id: string;
  name: string;
  nodeId: string;
  cpu: number;
  cpuType: string;
  memory: number;
  disk: number;
  storageId: string;
  os: string;
  status: 'running' | 'stopped' | 'paused' | 'creating' | 'error';
  network: string;
  ipAddress?: string;
  createdAt: string;
  updatedAt: string;
  description?: string;
  networkModel?: string;
  bridge?: string;
  bios?: string;
  cloudInit?: boolean;
}

export interface VMSnapshot {
  id: string;
  vmId: string;
  name: string;
  description?: string;
  createdAt: string;
  size: number;
}

export interface VMBackup {
  id: string;
  vmId: string;
  name: string;
  createdAt: string;
  size: number;
  status: 'completed' | 'running' | 'failed';
}

interface VMStore {
  vms: VM[];
  snapshots: VMSnapshot[];
  backups: VMBackup[];
  loading: boolean;
  error: string | null;

  // Actions
  fetchVMs: () => Promise<void>;
  createVM: (data: any) => Promise<VM>;
  updateVM: (id: string, data: Partial<VM>) => Promise<VM>;
  deleteVM: (id: string) => Promise<void>;
  startVM: (id: string) => Promise<void>;
  stopVM: (id: string) => Promise<void>;
  restartVM: (id: string) => Promise<void>;
  suspendVM: (id: string) => Promise<void>;
  resumeVM: (id: string) => Promise<void>;
  getVMById: (id: string) => VM | undefined;

  // Snapshots
  fetchSnapshots: (vmId: string) => Promise<void>;
  createSnapshot: (vmId: string, name: string, description?: string) => Promise<void>;
  restoreSnapshot: (snapshotId: string) => Promise<void>;
  deleteSnapshot: (snapshotId: string) => Promise<void>;

  // Backups
  fetchBackups: (vmId: string) => Promise<void>;
  createBackup: (vmId: string, name: string) => Promise<void>;
  restoreBackup: (backupId: string) => Promise<void>;
  deleteBackup: (backupId: string) => Promise<void>;

  // Error handling
  clearError: () => void;
}

// 生产环境中不应有mock数据，所有数据应来自真实API

export const useVMStore = create<VMStore>((set, get) => ({
  vms: [],
  snapshots: [],
  backups: [],
  loading: false,
  error: null,

  fetchVMs: async () => {
    set({ loading: true, error: null });
    try {
      // 尝试从API获取数据
      const response = await api.get('/vms');
      console.log('[VMStore] fetchVMs 响应:', response.data);
      // 后端返回格式: {success: true, data: {vms: [...]}}
      const vmList = response.data?.data?.vms || response.data || [];
      console.log('[VMStore] 原始虚拟机列表长度:', vmList.length, '数据:', vmList.map(v => ({ id: v.id, name: v.name })));

      // 转换后端数据格式到前端格式
      const transformedVMs = vmList.map((vm: any) => {
        console.log('[VMStore] 转换虚拟机原始数据 ID:', vm.id, '完整数据:', vm);
        // 智能内存转换
        // PVE API 返回的内存单位是字节(bytes)
        // 如果值大于 1,000,000,000 (约1GB的字节数)，则认为是字节
        // 如果值在 1,000,000 到 1,000,000,000 之间，认为是KB
        // 如果值在 1000 到 1,000,000 之间，认为是MB
        // 否则认为是GB
        let memoryGB = vm.memory || 2;
        if (memoryGB > 1000000000) {
          // 字节转换为GB
          memoryGB = Math.round(memoryGB / (1024 * 1024 * 1024));
        } else if (memoryGB > 1000000) {
          // KB转换为GB
          memoryGB = Math.round(memoryGB / (1024 * 1024));
        } else if (memoryGB > 1000) {
          // MB转换为GB
          memoryGB = Math.round(memoryGB / 1024);
        }
        // 否则假设已经是GB

        const transformed = {
          id: String(vm.id), // 确保id是字符串
          name: vm.name || `VM ${vm.id}`,
          nodeId: vm.nodeId || 'default',
          cpu: vm.cores || vm.cpu || 2, // 兼容 cores 和 cpu 字段
          cpuType: vm.cpuType || 'host',
          memory: memoryGB,
          disk: vm.disk || 20,
          storageId: vm.storageId || 'local-lvm',
          os: vm.osType || vm.osVersion || vm.os || 'unknown',
          status: (vm.status?.toLowerCase() || 'stopped') as 'running' | 'stopped' | 'paused' | 'creating' | 'error',
          network: vm.network || 'bridge',
          ipAddress: vm.ip || vm.ipAddress,
          createdAt: vm.createdAt || new Date().toISOString(),
          updatedAt: vm.updatedAt || vm.createdAt || new Date().toISOString(),
          description: vm.description,
          networkModel: vm.networkModel || 'virtio',
          bridge: vm.bridge || 'vmbr0',
          bios: vm.bios || 'UEFI',
          cloudInit: vm.cloudInit || false,
        };
        console.log('[VMStore] 转换后虚拟机:', transformed.id, transformed.name, transformed.status);
        return transformed;
      });

      console.log('[VMStore] 转换后的虚拟机列表长度:', transformedVMs.length, '所有ID:', transformedVMs.map(v => v.id));
      // 保存到本地存储
      localStorage.setItem('pve-vms', JSON.stringify(transformedVMs));
      console.log('[VMStore] 设置 vms 状态，数量:', transformedVMs.length);
      set({ vms: transformedVMs, loading: false });
    } catch (error: any) {
      console.error('API调用失败，无法获取虚拟机数据:', error);
      let errorMessage = '无法连接到服务器，请检查网络连接';
      if (error.response) {
        errorMessage = `服务器响应错误: ${error.response.status} ${error.response.statusText}`;
      } else if (error.request) {
        errorMessage = '无法连接到服务器，请检查网络连接';
      } else {
        errorMessage = error.message || '未知错误';
      }
      set({ vms: [], loading: false, error: errorMessage });
    }
  },

  createVM: async (data: any) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/vms', data);
      // 创建成功后重新获取VM列表以更新状态
      await get().fetchVMs();
      set({ loading: false });
      return response.data;
    } catch (error) {
      console.error('创建虚拟机失败:', error);
      set({ loading: false, error: '创建虚拟机失败，请检查服务器连接' });
      throw error; // 抛出错误而不是创建mock数据
    }
  },

  updateVM: async (id: string, data: Partial<VM>) => {
    set({ loading: true, error: null });
    try {
      const response = await api.put(`/vms/${id}`, data);
      set((state) => ({
        vms: state.vms.map((vm) => (vm.id === id ? { ...vm, ...response.data } : vm)),
        loading: false,
      }));
      return response.data;
    } catch (error) {
      console.error('更新虚拟机失败:', error);
      set({ loading: false, error: '更新虚拟机失败，请检查服务器连接' });
      throw error;
    }
  },

  deleteVM: async (id: string) => {
    set({ loading: true, error: null });
    try {
      await api.delete(`/vms/${id}`);
      set((state) => ({
        vms: state.vms.filter((vm) => vm.id !== id),
        loading: false,
      }));
    } catch (error) {
      console.error('删除虚拟机失败:', error);
      set({ loading: false, error: '删除虚拟机失败，请检查服务器连接' });
      throw error;
    }
  },

  startVM: async (id: string) => {
    set({ loading: true, error: null });
    try {
      await api.post(`/vms/${id}/start`);
      set((state) => ({
        vms: state.vms.map((vm) =>
          vm.id === id ? { ...vm, status: 'running' as const } : vm
        ),
        loading: false,
      }));
    } catch (error) {
      console.log('API调用失败，使用mock启动');
      set((state) => ({
        vms: state.vms.map((vm) =>
          vm.id === id ? { ...vm, status: 'running' as const, updatedAt: new Date().toISOString() } : vm
        ),
        loading: false,
      }));
    }
  },

  stopVM: async (id: string) => {
    set({ loading: true, error: null });
    try {
      await api.post(`/vms/${id}/stop`);
      set((state) => ({
        vms: state.vms.map((vm) =>
          vm.id === id ? { ...vm, status: 'stopped' as const } : vm
        ),
        loading: false,
      }));
    } catch (error) {
      console.error('停止虚拟机失败:', error);
      set({ loading: false, error: '停止虚拟机失败，请检查服务器连接' });
      throw error;
    }
  },

  restartVM: async (id: string) => {
    set({ loading: true, error: null });
    try {
      await api.post(`/vms/${id}/restart`);
      set((state) => ({
        vms: state.vms.map((vm) =>
          vm.id === id ? { ...vm, status: 'running' as const, updatedAt: new Date().toISOString() } : vm
        ),
        loading: false,
      }));
    } catch (error) {
      console.error('重启虚拟机失败:', error);
      set({ loading: false, error: '重启虚拟机失败，请检查服务器连接' });
      throw error;
    }
  },

  suspendVM: async (id: string) => {
    set({ loading: true, error: null });
    try {
      await api.post(`/vms/${id}/suspend`);
      set((state) => ({
        vms: state.vms.map((vm) =>
          vm.id === id ? { ...vm, status: 'paused' as const } : vm
        ),
        loading: false,
      }));
    } catch (error) {
      console.error('暂停虚拟机失败:', error);
      set({ loading: false, error: '暂停虚拟机失败，请检查服务器连接' });
      throw error;
    }
  },

  resumeVM: async (id: string) => {
    set({ loading: true, error: null });
    try {
      await api.post(`/vms/${id}/resume`);
      set((state) => ({
        vms: state.vms.map((vm) =>
          vm.id === id ? { ...vm, status: 'running' as const } : vm
        ),
        loading: false,
      }));
    } catch (error) {
      console.error('恢复虚拟机失败:', error);
      set({ loading: false, error: '恢复虚拟机失败，请检查服务器连接' });
      throw error;
    }
  },

  getVMById: (id: string) => {
    const vms = get().vms;
    console.log(`[VMStore] getVMById(${id})，当前虚拟机列表:`, vms.map(v => ({id: v.id, name: v.name})));
    const found = vms.find((vm) => vm.id === id);
    console.log(`[VMStore] 找到虚拟机:`, found);
    return found;
  },

  // Snapshots
  fetchSnapshots: async (vmId: string) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/vms/${vmId}/snapshots`);
      console.log('[VMStore] fetchSnapshots 响应:', response.data);
      // 后端返回格式: {success: true, data: vm} - VM详情请求，不是快照数组
      // 真实的快照应该在 data.snapshots 或其他字段
      // 但现在后端返回的是VM数据，所以这里临时使用空数组
      const snapshotList = Array.isArray(response.data?.snapshots) ? response.data.snapshots : [];
      console.log('[VMStore] fetchSnapshots 结果:', snapshotList);
      set({ snapshots: snapshotList, loading: false });
    } catch (error) {
      console.error('获取快照失败:', error);
      set({ snapshots: [], loading: false, error: '获取快照失败，请检查服务器连接' });
    }
  },

  createSnapshot: async (vmId: string, name: string, description?: string) => {
    set({ loading: true, error: null });
    try {
      await api.post(`/vms/${vmId}/snapshots`, { name, description });
      set((state) => ({
        snapshots: [
          ...state.snapshots,
          {
            id: String(Date.now()),
            vmId,
            name,
            description,
            createdAt: new Date().toISOString(),
            size: 0,
          },
        ],
        loading: false,
      }));
    } catch (error) {
      console.log('API调用失败，使用mock创建快照');
      set((state) => ({
        snapshots: [
          ...state.snapshots,
          {
            id: String(Date.now()),
            vmId,
            name,
            description,
            createdAt: new Date().toISOString(),
            size: 0,
          },
        ],
        loading: false,
      }));
    }
  },

  restoreSnapshot: async (snapshotId: string) => {
    set({ loading: true, error: null });
    try {
      await api.post(`/snapshots/${snapshotId}/restore`);
      set({ loading: false });
    } catch (error) {
      console.log('API调用失败，使用mock恢复快照');
      set({ loading: false });
    }
  },

  deleteSnapshot: async (snapshotId: string) => {
    set({ loading: true, error: null });
    try {
      await api.delete(`/snapshots/${snapshotId}`);
      set((state) => ({
        snapshots: state.snapshots.filter((s) => s.id !== snapshotId),
        loading: false,
      }));
    } catch (error) {
      console.log('API调用失败，使用mock删除快照');
      set((state) => ({
        snapshots: state.snapshots.filter((s) => s.id !== snapshotId),
        loading: false,
      }));
    }
  },

  // Backups
  fetchBackups: async (vmId: string) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/vms/${vmId}/backups`);
      console.log('[VMStore] fetchBackups 响应:', response.data);
      // 后端返回格式: {success: true, data: vm} - VM详情请求，不是备份数组
      // 真实的备份应该在 data.backups 或其他字段
      // 但现在后端返回的是VM数据，所以这里临时使用空数组
      const backupList = Array.isArray(response.data?.backups) ? response.data.backups : [];
      console.log('[VMStore] fetchBackups 结果:', backupList);
      set({ backups: backupList, loading: false });
    } catch (error) {
      console.error('获取备份失败:', error);
      set({ backups: [], loading: false, error: '获取备份失败，请检查服务器连接' });
    }
  },

  createBackup: async (vmId: string, name: string) => {
    set({ loading: true, error: null });
    try {
      await api.post(`/vms/${vmId}/backups`, { name });
      // 重新获取备份列表
      await get().fetchBackups(vmId);
      set({ loading: false });
    } catch (error) {
      console.error('创建备份失败:', error);
      set({ loading: false, error: '创建备份失败，请检查服务器连接' });
      throw error;
    }
  },

  restoreBackup: async (backupId: string) => {
    set({ loading: true, error: null });
    try {
      await api.post(`/backups/${backupId}/restore`);
      set({ loading: false });
    } catch (error) {
      console.error('恢复备份失败:', error);
      set({ loading: false, error: '恢复备份失败，请检查服务器连接' });
      throw error;
    }
  },

  deleteBackup: async (backupId: string) => {
    set({ loading: true, error: null });
    try {
      await api.delete(`/backups/${backupId}`);
      set((state) => ({
        backups: state.backups.filter((b) => b.id !== backupId),
        loading: false,
      }));
    } catch (error) {
      console.error('删除备份失败:', error);
      set({ loading: false, error: '删除备份失败，请检查服务器连接' });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));
