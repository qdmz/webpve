import { useEffect, useState } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import {
  Plus,
  Search,
  Power,
  Play,
  Square,
  RotateCw,
  Pause,
  MoreVertical,
  HardDrive,
  Cpu,
  Activity,
  Loader2
} from 'lucide-react';
import { getStatusColor } from '../lib/utils';
import { useVMStore } from '../store/vmStore';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

interface Node {
  id: string;
  name: string;
  ip: string;
}

export default function VMList() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'running' | 'stopped' | 'paused' | 'creating' | 'error'>('all');
  const [nodeFilter, setNodeFilter] = useState<string>('all');
  const [nodes, setNodes] = useState<Node[]>([]);

  // 使用VMStore
  const { vms, loading, error, fetchVMs, startVM, stopVM, restartVM, suspendVM, resumeVM } = useVMStore();

  // 初始化时获取虚拟机列表和节点列表
  useEffect(() => {
    fetchVMs();
    // 获取节点列表
    fetch('/api/nodes')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setNodes(data.data);
        }
      })
      .catch(err => console.error('获取节点列表失败:', err));
  }, [fetchVMs]);

  // 获取节点名称
  const getNodeName = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    return node?.name || nodeId;
  };

  // 过滤虚拟机
  const filteredVMs = vms.filter((vm) => {
    const matchesSearch = vm.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || vm.status === statusFilter;
    const matchesNode = nodeFilter === 'all' || vm.nodeId === nodeFilter;
    return matchesSearch && matchesStatus && matchesNode;
  });

  // 虚拟机操作
  const handleVMAction = async (vmId: string, action: string, vmName: string) => {
    try {
      switch (action) {
        case 'start':
          await startVM(vmId);
          toast.success(`虚拟机 ${vmName} 启动成功`);
          break;
        case 'stop':
          await stopVM(vmId);
          toast.success(`虚拟机 ${vmName} 停止成功`);
          break;
        case 'restart':
          await restartVM(vmId);
          toast.success(`虚拟机 ${vmName} 重启成功`);
          break;
        case 'suspend':
          await suspendVM(vmId);
          toast.success(`虚拟机 ${vmName} 暂停成功`);
          break;
        case 'resume':
          await resumeVM(vmId);
          toast.success(`虚拟机 ${vmName} 恢复成功`);
          break;
      }
      await fetchVMs(); // 刷新列表
    } catch (error) {
      console.error('操作失败:', error);
      toast.error('操作失败，请重试');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <Activity className="w-5 h-5" />;
      case 'stopped':
        return <Square className="w-5 h-5" />;
      case 'paused':
        return <Pause className="w-5 h-5" />;
      default:
        return <Power className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">虚拟机管理</h1>
          <p className="text-gray-600 mt-1 text-sm md:text-base">管理您的所有虚拟机实例</p>
        </div>
        <Link to="/vms/create">
          <Button className="gap-2 w-full sm:w-auto">
            <Plus className="w-4 h-4" />
            创建虚拟机
          </Button>
        </Link>
      </div>

      {/* 搜索和筛选 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="w-full md:flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="搜索虚拟机名称..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-700 whitespace-nowrap">节点:</label>
              <select
                value={nodeFilter}
                onChange={(e) => setNodeFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                <option value="all">全部节点</option>
                {nodes.map((node) => (
                  <option key={node.id} value={node.id}>
                    {node.name} ({node.status})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={statusFilter === 'all' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('all')}
                size="sm"
              >
                全部
              </Button>
              <Button
                variant={statusFilter === 'running' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('running')}
                size="sm"
              >
                运行中
              </Button>
              <Button
                variant={statusFilter === 'stopped' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('stopped')}
                size="sm"
              >
                已停止
              </Button>
              <Button
                variant={statusFilter === 'paused' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('paused')}
                size="sm"
              >
                已暂停
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <p className="text-red-700 font-medium">加载虚拟机列表失败</p>
          <p className="text-red-600 text-sm mt-1">{error}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-2"
            onClick={() => fetchVMs()}
          >
            重试
          </Button>
        </div>
      )}

      {/* 虚拟机列表 */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-gray-400" />
          <p className="text-gray-600">加载中...</p>
        </div>
      ) : filteredVMs.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <HardDrive className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">没有找到虚拟机</h3>
            <p className="text-gray-600 mb-4">
              {searchQuery || statusFilter !== 'all'
                ? '尝试调整搜索条件或筛选器'
                : '创建您的第一个虚拟机'}
            </p>
            {!searchQuery && statusFilter === 'all' && (
              <Link to="/vms/create">
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  创建虚拟机
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredVMs.map((vm) => (
            <Link key={vm.id} to={`/vms/${vm.id}`}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${getStatusColor(vm.status)}`}>
                        {getStatusIcon(vm.status)}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{vm.name}</h3>
                        <p className="text-sm text-gray-600">{vm.os}</p>
                        {vm.description && (
                          <p className="text-xs text-gray-500 mt-1">{vm.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {vm.status === 'running' && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                              e.preventDefault();
                              handleVMAction(vm.id, 'restart', vm.name);
                            }}
                            title="重启"
                          >
                            <RotateCw className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                              e.preventDefault();
                              handleVMAction(vm.id, 'stop', vm.name);
                            }}
                            title="停止"
                          >
                            <Square className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                      {vm.status === 'stopped' && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.preventDefault();
                            handleVMAction(vm.id, 'start', vm.name);
                          }}
                          title="启动"
                        >
                          <Play className="w-4 h-4" />
                        </Button>
                      )}
                      {vm.status === 'paused' && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={(e) => {
                            e.preventDefault();
                            handleVMAction(vm.id, 'resume', vm.name);
                          }}
                          title="恢复"
                        >
                          <Play className="w-4 h-4" />
                        </Button>
                      )}
                      {vm.status === 'creating' && (
                        <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                      )}
                      <Button variant="ghost" size="icon" title="更多选项">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Cpu className="w-4 h-4" />
                        <span>CPU: {vm.cpu || 2}核 ({vm.cpuType || 'host'})</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <HardDrive className="w-4 h-4" />
                        <span>磁盘: {vm.disk}GB</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Activity className="w-4 h-4" />
                        <span>内存: {vm.memory}GB</span>
                      </div>
                      {vm.ipAddress && (
                        <div className="text-gray-600">{vm.ipAddress}</div>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="text-gray-600">节点: {getNodeName(vm.nodeId)}</div>
                      <div className="text-gray-600">存储: {vm.storageId}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
