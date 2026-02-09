import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Play,
  Square,
  RotateCw,
  Pause,
  HardDrive,
  Cpu,
  Activity,
  ArrowLeft,
  Terminal,
  Trash2,
  Monitor,
  Camera,
  Settings,
  Save,
  Clock,
  Plus,
  Upload,
  Shield,
  Network,
  Folder
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useVMStore } from '../store/vmStore';
import { toast } from 'sonner';
import Monitoring from '../components/Monitoring';
import Console from '../components/Console';
import FileManager from '../components/FileManager';

interface Node {
  id: string;
  name: string;
  ip: string;
}

export default function VMDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [showConsole, setShowConsole] = useState(false);
  const [consoleType, setConsoleType] = useState<'vnc' | 'ssh'>('vnc');
  const [nodes, setNodes] = useState<Node[]>([]);
  const {
    getVMById,
    fetchVMs,
    startVM,
    stopVM,
    restartVM,
    suspendVM,
    resumeVM,
    fetchSnapshots,
    createSnapshot,
    restoreSnapshot,
    deleteSnapshot,
    fetchBackups,
    createBackup,
    restoreBackup,
    deleteBackup,
    updateVM,
  } = useVMStore();

  const [activeTab, setActiveTab] = useState('overview');
  const [isEditingConfig, setIsEditingConfig] = useState(false);
  const [configForm, setConfigForm] = useState({
    cpu: 2,
    memory: 4,
    disk: 50,
  });

  const [snapshotName, setSnapshotName] = useState('');
  const [snapshotDesc, setSnapshotDesc] = useState('');
  const [backupName, setBackupName] = useState('');

  const { snapshots, backups, loading } = useVMStore();
  const vms = useVMStore(state => state.vms);
  const vm = id ? getVMById(id) : null;
  
  console.log('[VMDetails] ====== 渲染开始 ======');
  console.log('[VMDetails] 参数id:', id);
  console.log('[VMDetails] 当前vms数量:', vms.length, 'ID列表:', vms.map(v => v.id));
  console.log('[VMDetails] getVMById调用结果:', vm);
  console.log('[VMDetails] loading状态:', loading);
  console.log('[VMDetails] 组件完整状态:', { id, vm: vm?.name, vmsCount: vms.length, loading, snapshotsCount: snapshots.length, backupsCount: backups.length });
  
  useEffect(() => {
    console.log('[VMDetails] vms更新:', vms.map(v => ({ id: v.id, name: v.name })));
    console.log('[VMDetails] 当前vms长度:', vms.length);
    if (id) {
      const found = vms.find(v => v.id === id);
      console.log('[VMDetails] 在vms中查找ID', id, '结果:', found ? found.name : '未找到');
    }
  }, [vms, id]);

  // 获取节点列表
  useEffect(() => {
    fetch('/api/nodes')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setNodes(data.data);
        }
      })
      .catch(err => console.error('获取节点列表失败:', err));
  }, []);

  // 获取节点名称
  const getNodeName = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    return node?.name || nodeId;
  };

  useEffect(() => {
    console.log('[VMDetails] useEffect triggered, id:', id);
    if (id) {
      console.log('[VMDetails] 开始获取虚拟机数据');
      fetchVMs().then(() => {
        console.log('[VMDetails] fetchVMs 完成');
        fetchSnapshots(id).catch(err => console.error('[VMDetails] fetchSnapshots 错误:', err));
        fetchBackups(id).catch(err => console.error('[VMDetails] fetchBackups 错误:', err));
      }).catch(err => console.error('[VMDetails] fetchVMs 错误:', err));
    }
  }, [id, fetchVMs, fetchSnapshots, fetchBackups]);

  useEffect(() => {
    if (vm) {
      setConfigForm({
        cpu: vm.cpu,
        memory: vm.memory,
        disk: vm.disk,
      });
    }
  }, [vm]);

  if (!vm) {
    console.log('[VMDetails] vm为null，返回错误/加载页面');
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center space-y-4">
          {loading ? (
            <>
              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
              <p className="text-gray-600">正在加载虚拟机数据...</p>
              <div className="mt-4 text-sm text-gray-500 bg-gray-50 p-4 rounded">
                <p>ID: {id}</p>
                <p>当前VM列表: {vms.length} 个</p>
                <p>可用VM ID: {vms.map(v => v.id).join(', ')}</p>
              </div>
            </>
          ) : (
            <>
              <p className="text-gray-600">虚拟机不存在或加载失败</p>
              <div className="flex gap-2 justify-center">
                <Link to="/vms">
                  <Button variant="outline" className="mt-4">
                    返回列表
                  </Button>
                </Link>
                <Button variant="default" className="mt-4" onClick={() => fetchVMs()}>
                  重试加载
                </Button>
              </div>
              <div className="mt-4 text-sm text-gray-500 bg-red-50 p-4 rounded">
                <p className="font-bold">调试信息:</p>
                <p>虚拟机ID: {id}</p>
                <p>当前虚拟机列表数量: {vms.length}</p>
                <p>列表中的虚拟机ID: {vms.map(v => v.id).join(', ')}</p>
                <p>是否在列表中: {vms.find(v => v.id === id) ? '是' : '否'}</p>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  const handleVMAction = async (action: string) => {
    try {
      switch (action) {
        case 'start':
          await startVM(vm.id);
          toast.success(`虚拟机 ${vm.name} 启动成功`);
          break;
        case 'stop':
          await stopVM(vm.id);
          toast.success(`虚拟机 ${vm.name} 停止成功`);
          break;
        case 'restart':
          await restartVM(vm.id);
          toast.success(`虚拟机 ${vm.name} 重启成功`);
          break;
        case 'suspend':
          await suspendVM(vm.id);
          toast.success(`虚拟机 ${vm.name} 暂停成功`);
          break;
        case 'resume':
          await resumeVM(vm.id);
          toast.success(`虚拟机 ${vm.name} 恢复成功`);
          break;
      }
      await fetchVMs();
    } catch (error) {
      console.error('操作失败:', error);
      toast.error('操作失败，请重试');
    }
  };

  const handleUpdateConfig = async () => {
    try {
      await updateVM(vm.id, configForm);
      toast.success('配置更新成功');
      setIsEditingConfig(false);
      await fetchVMs();
    } catch (error) {
      console.error('更新失败:', error);
      toast.error('更新失败，请重试');
    }
  };

  const handleCreateSnapshot = async () => {
    if (!snapshotName.trim()) {
      toast.error('请输入快照名称');
      return;
    }
    try {
      await createSnapshot(vm.id, snapshotName, snapshotDesc);
      toast.success('快照创建成功');
      setSnapshotName('');
      setSnapshotDesc('');
      await fetchSnapshots(vm.id);
    } catch (error) {
      console.error('创建快照失败:', error);
      toast.error('创建快照失败，请重试');
    }
  };

  const handleCreateBackup = async () => {
    if (!backupName.trim()) {
      toast.error('请输入备份名称');
      return;
    }
    try {
      await createBackup(vm.id, backupName);
      toast.success('备份创建成功');
      setBackupName('');
      await fetchBackups(vm.id);
    } catch (error) {
      console.error('创建备份失败:', error);
      toast.error('创建备份失败，请重试');
    }
  };

  const handleRestoreSnapshot = async (snapshotId: string) => {
    try {
      await restoreSnapshot(snapshotId);
      toast.success('快照恢复成功');
      await fetchVMs();
    } catch (error) {
      console.error('恢复快照失败:', error);
      toast.error('恢复快照失败，请重试');
    }
  };

  const handleDeleteSnapshot = async (snapshotId: string) => {
    if (!confirm('确定要删除此快照吗？')) return;
    try {
      await deleteSnapshot(snapshotId);
      toast.success('快照删除成功');
      await fetchSnapshots(vm.id);
    } catch (error) {
      console.error('删除快照失败:', error);
      toast.error('删除快照失败，请重试');
    }
  };

  const handleRestoreBackup = async (backupId: string) => {
    try {
      await restoreBackup(backupId);
      toast.success('备份恢复成功');
      await fetchVMs();
    } catch (error) {
      console.error('恢复备份失败:', error);
      toast.error('恢复备份失败，请重试');
    }
  };

  const handleDeleteBackup = async (backupId: string) => {
    if (!confirm('确定要删除此备份吗？')) return;
    try {
      await deleteBackup(backupId);
      toast.success('备份删除成功');
      await fetchBackups(vm.id);
    } catch (error) {
      console.error('删除备份失败:', error);
      toast.error('删除备份失败，请重试');
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      running: 'bg-green-100 text-green-800',
      stopped: 'bg-red-100 text-red-800',
      paused: 'bg-yellow-100 text-yellow-800',
      creating: 'bg-blue-100 text-blue-800',
      error: 'bg-gray-100 text-gray-800',
    };
    return colors[status] || colors.error;
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/vms">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{vm.name}</h1>
            <p className="text-gray-600 mt-1 flex items-center gap-2">
              <span>{vm.os}</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(vm.status)}`}>
                {vm.status === 'creating' ? '创建中' : vm.status === 'stopped' ? '已停止' : vm.status === 'paused' ? '已暂停' : vm.status === 'running' ? '运行中' : '错误'}
              </span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {vm.status === 'running' && (
            <>
              <Button variant="outline" size="sm" className="gap-2" onClick={() => { setConsoleType('vnc'); setShowConsole(true); }}>
                <Monitor className="w-4 h-4" />
                VNC
              </Button>
              <Button variant="outline" size="sm" className="gap-2" onClick={() => { setConsoleType('ssh'); setShowConsole(true); }}>
                <Terminal className="w-4 h-4" />
                SSH
              </Button>
              <Button variant="outline" size="sm" className="gap-2" onClick={() => handleVMAction('restart')}>
                <RotateCw className="w-4 h-4" />
                重启
              </Button>
              <Button variant="outline" size="sm" className="gap-2" onClick={() => handleVMAction('suspend')}>
                <Pause className="w-4 h-4" />
                暂停
              </Button>
              <Button variant="destructive" size="sm" className="gap-2" onClick={() => handleVMAction('stop')}>
                <Square className="w-4 h-4" />
                停止
              </Button>
            </>
          )}
          {vm.status === 'stopped' && (
            <Button variant="default" size="sm" className="gap-2" onClick={() => handleVMAction('start')}>
              <Play className="w-4 h-4" />
              启动
            </Button>
          )}
          {vm.status === 'paused' && (
            <Button variant="default" size="sm" className="gap-2" onClick={() => handleVMAction('resume')}>
              <Play className="w-4 h-4" />
              恢复
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => { setConsoleType('vnc'); setShowConsole(true); }}
          >
            <Monitor className="w-4 h-4" />
            VNC
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => { setConsoleType('ssh'); setShowConsole(true); }}
          >
            <Terminal className="w-4 h-4" />
            SSH
          </Button>
        </div>
      </div>

      {/* 终端控制台 */}
      {showConsole && (
        <Console
          vmId={vm.id}
          vmName={vm.name}
          type={consoleType}
          onClose={() => setShowConsole(false)}
        />
      )}

      {/* 标签页 */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-6 lg:w-auto lg:inline-grid">
          <TabsTrigger value="overview" className="gap-2">
            <Activity className="w-4 h-4" />
            概览
          </TabsTrigger>
          <TabsTrigger value="config" className="gap-2">
            <Settings className="w-4 h-4" />
            配置
          </TabsTrigger>
          <TabsTrigger value="monitor" className="gap-2">
            <Monitor className="w-4 h-4" />
            监控
          </TabsTrigger>
          <TabsTrigger value="files" className="gap-2">
            <Folder className="w-4 h-4" />
            文件
          </TabsTrigger>
          <TabsTrigger value="snapshots" className="gap-2">
            <Camera className="w-4 h-4" />
            快照
          </TabsTrigger>
          <TabsTrigger value="backups" className="gap-2">
            <HardDrive className="w-4 h-4" />
            备份
          </TabsTrigger>
        </TabsList>

        {/* 概览标签 */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 基本信息 */}
            <Card>
              <CardHeader>
                <CardTitle>基本信息</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">虚拟机ID</p>
                    <p className="font-mono text-sm">{vm.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">节点</p>
                    <p className="font-medium">{getNodeName(vm.nodeId)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">IP地址</p>
                    <p className="font-mono">{vm.ipAddress || '未配置'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">存储</p>
                    <p className="font-medium">{vm.storageId || 'local-lvm'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">创建时间</p>
                    <p className="text-sm">{vm.createdAt ? new Date(vm.createdAt).toLocaleString() : '未知'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">更新时间</p>
                    <p className="text-sm">{vm.updatedAt ? new Date(vm.updatedAt).toLocaleString() : '未知'}</p>
                  </div>
                </div>
                {vm.description && (
                  <div>
                    <p className="text-sm text-gray-600">描述</p>
                    <p className="text-sm">{vm.description}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 资源配置 */}
            <Card>
              <CardHeader>
                <CardTitle>资源配置</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-5 h-5 text-gray-600" />
                      <span className="text-sm font-medium text-gray-700">CPU</span>
                    </div>
                    <span className="text-lg font-bold text-gray-900">{vm.cpu} 核心</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: vm.status === 'running' ? '45%' : '0%' }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Activity className="w-5 h-5 text-gray-600" />
                      <span className="text-sm font-medium text-gray-700">内存</span>
                    </div>
                    <span className="text-lg font-bold text-gray-900">{vm.memory} GB</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full"
                      style={{ width: vm.status === 'running' ? '52%' : '0%' }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <HardDrive className="w-5 h-5 text-gray-600" />
                      <span className="text-sm font-medium text-gray-700">磁盘</span>
                    </div>
                    <span className="text-lg font-bold text-gray-900">{vm.disk} GB</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{ width: '68%' }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 网络配置 */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>网络配置</CardTitle>
                  <div className="flex gap-2">
                    <Link to={`/vms/${vm.id}/firewall`}>
                      <Button variant="outline" size="sm" className="gap-2">
                        <Shield className="w-4 h-4" />
                        防火墙
                      </Button>
                    </Link>
                    <Link to={`/vms/${vm.id}/port-forwarding`}>
                      <Button variant="outline" size="sm" className="gap-2">
                        <Network className="w-4 h-4" />
                        端口转发
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">网络类型</p>
                    <p className="font-medium capitalize">{vm.network}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">网络模型</p>
                    <p className="font-medium">{vm.networkModel || 'virtio'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">桥接</p>
                    <p className="font-medium">{vm.bridge || 'vmbr0'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">IP地址</p>
                    <p className="font-mono">{vm.ipAddress || '未配置'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* 配置标签 */}
        <TabsContent value="config" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>硬件配置</CardTitle>
                  <CardDescription>修改虚拟机的硬件资源配置</CardDescription>
                </div>
                {!isEditingConfig && (
                  <Button size="sm" onClick={() => setIsEditingConfig(true)}>
                    <Settings className="w-4 h-4 mr-2" />
                    编辑配置
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {isEditingConfig ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">CPU核心数</label>
                      <Input
                        type="number"
                        min="1"
                        max="64"
                        value={configForm.cpu}
                        onChange={(e) => setConfigForm({ ...configForm, cpu: parseInt(e.target.value) })}
                      />
                      <p className="text-sm text-gray-500">范围: 1-64</p>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">内存大小 (GB)</label>
                      <Input
                        type="number"
                        min="1"
                        max="128"
                        value={configForm.memory}
                        onChange={(e) => setConfigForm({ ...configForm, memory: parseInt(e.target.value) })}
                      />
                      <p className="text-sm text-gray-500">范围: 1-128 GB</p>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">磁盘大小 (GB)</label>
                      <Input
                        type="number"
                        min="20"
                        max="1000"
                        value={configForm.disk}
                        onChange={(e) => setConfigForm({ ...configForm, disk: parseInt(e.target.value) })}
                      />
                      <p className="text-sm text-gray-500">范围: 20-1000 GB</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handleUpdateConfig}>
                      <Save className="w-4 h-4 mr-2" />
                      保存配置
                    </Button>
                    <Button variant="outline" onClick={() => setIsEditingConfig(false)}>
                      取消
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <p className="text-sm text-gray-600">CPU核心数</p>
                      <p className="text-2xl font-bold">{vm.cpu} 核心</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">内存大小</p>
                      <p className="text-2xl font-bold">{vm.memory} GB</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">磁盘大小</p>
                      <p className="text-2xl font-bold">{vm.disk} GB</p>
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">CPU类型</p>
                    <p className="font-medium">{vm.cpuType}</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">BIOS类型</p>
                    <p className="font-medium">{vm.bios || 'UEFI'}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 监控标签 */}
        <TabsContent value="monitor" className="space-y-6">
          <Monitoring vmId={vm.id} status={vm.status} />
        </TabsContent>

        {/* 快照标签 */}
        <TabsContent value="snapshots" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>快照管理</CardTitle>
              <CardDescription>管理虚拟机快照</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex gap-2">
                <Input
                  placeholder="快照名称"
                  value={snapshotName}
                  onChange={(e) => setSnapshotName(e.target.value)}
                />
                <Input
                  placeholder="描述（可选）"
                  value={snapshotDesc}
                  onChange={(e) => setSnapshotDesc(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={handleCreateSnapshot} disabled={!snapshotName.trim()}>
                  <Plus className="w-4 h-4 mr-2" />
                  创建快照
                </Button>
              </div>

              {snapshots.length === 0 ? (
                <div className="text-center py-12">
                  <Camera className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">暂无快照</h3>
                  <p className="text-gray-600">创建您的第一个快照以保存虚拟机状态</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {snapshots.map((snapshot) => (
                    <div key={snapshot.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{snapshot.name}</h4>
                          {snapshot.description && (
                            <p className="text-sm text-gray-600 mt-1">{snapshot.description}</p>
                          )}
                          <p className="text-sm text-gray-500 mt-2">
                            <Clock className="w-3 h-3 inline mr-1" />
                            {snapshot.createdAt ? new Date(snapshot.createdAt).toLocaleString() : '未知时间'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-600">{formatSize(snapshot.size)}</span>
                          <Button variant="outline" size="sm" onClick={() => handleRestoreSnapshot(snapshot.id)}>
                            <Upload className="w-4 h-4 mr-2" />
                            恢复
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDeleteSnapshot(snapshot.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 备份标签 */}
        <TabsContent value="backups" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>备份管理</CardTitle>
              <CardDescription>管理虚拟机备份</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex gap-2">
                <Input
                  placeholder="备份名称"
                  value={backupName}
                  onChange={(e) => setBackupName(e.target.value)}
                />
                <Button onClick={handleCreateBackup} disabled={!backupName.trim()}>
                  <Plus className="w-4 h-4 mr-2" />
                  创建备份
                </Button>
              </div>

              {backups.length === 0 ? (
                <div className="text-center py-12">
                  <HardDrive className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">暂无备份</h3>
                  <p className="text-gray-600">创建您的第一个备份以保护虚拟机数据</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {backups.map((backup) => (
                    <div key={backup.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{backup.name}</h4>
                          <p className="text-sm text-gray-500 mt-2">
                            <Clock className="w-3 h-3 inline mr-1" />
                            {backup.createdAt ? new Date(backup.createdAt).toLocaleString() : '未知时间'}
                          </p>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-2 ${
                            backup.status === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : backup.status === 'running'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {backup.status === 'completed' ? '完成' : backup.status === 'running' ? '进行中' : '失败'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-600">{formatSize(backup.size)}</span>
                          <Button variant="outline" size="sm" onClick={() => handleRestoreBackup(backup.id)}>
                            <Upload className="w-4 h-4 mr-2" />
                            恢复
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDeleteBackup(backup.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
