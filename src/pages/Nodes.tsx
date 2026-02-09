import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import {
  Server,
  Plus,
  Activity,
  Cpu,
  HardDrive,
  MemoryStick,
  RefreshCw,
  Settings,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';

interface Node {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'maintenance';
  cpuCores: number;
  cpuUsage: number;
  totalMemory: number;
  memoryUsage: number;
  totalDisk: number;
  diskUsage: number;
  ip: string;
  version: string;
  uptime: string;
  vmCount: number;
}

export default function Nodes() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [isAddingNode, setIsAddingNode] = useState(false);
  const [newNode, setNewNode] = useState({
    name: '',
    ip: '',
    port: '8006',
    username: 'root@pam',
    password: '',
    type: 'pve',
    token: ''
  });

  useEffect(() => {
    // 从后端API加载节点数据
    fetch('/api/nodes')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          // 转换后端数据格式到前端需要的格式
          const formattedNodes: Node[] = data.data.map((node: any) => ({
            id: node.id,
            name: node.name || `Node-${node.ip}`,
            status: node.status || 'offline',
            // 使用后端真实的CPU核心数，如果没有则使用默认值
            cpuCores: node.cpuCores || 24,
            // 使用后端真实的CPU使用率
            cpuUsage: typeof node.cpuUsage === 'number' ? node.cpuUsage : 0,
            // 使用后端真实的内存总量（GB）
            totalMemory: node.totalMemory || 128,
            // 使用后端真实的内存使用率
            memoryUsage: typeof node.memoryUsage === 'number' ? node.memoryUsage : 0,
            // 使用后端真实的磁盘总量（GB）
            totalDisk: node.totalDisk || 2048,
            // 使用后端真实的磁盘使用率
            diskUsage: typeof node.diskUsage === 'number' ? node.diskUsage : 0,
            ip: node.ip,
            // 使用后端真实的PVE版本
            version: node.version || '8.1.4',
            // 使用后端真实的运行时间
            uptime: node.uptime || '0天 0小时',
            // 使用后端真实的虚拟机数量
            vmCount: node.vmCount || 0,
          }));
          setNodes(formattedNodes);
          console.log('[Nodes] 加载节点数据:', formattedNodes);
        } else {
          toast.error('加载节点失败');
        }
      })
      .catch((err) => {
        console.error('[Nodes] 加载节点失败:', err);
        toast.error('网络错误，无法加载节点');
      });
  }, []);

  const handleAddNode = () => {
    if (!newNode.name || !newNode.ip) {
      toast.error('请填写节点名称和IP地址');
      return;
    }

    const nodeData = {
      name: newNode.name,
      ip: newNode.ip,
      port: parseInt(newNode.port) || 8006,
      username: newNode.username,
      password: newNode.password,
      type: newNode.type || 'pve',
      status: 'offline',
      token: newNode.token || ''
    };

    fetch('/api/nodes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nodeData)
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        // 转换为前端格式
        const addedNode: Node = {
          id: data.data.id,
          name: data.data.name,
          status: data.data.status,
          cpuCores: 24,
          cpuUsage: 0,
          totalMemory: 128,
          memoryUsage: 0,
          totalDisk: 2048,
          diskUsage: 0,
          ip: data.data.ip,
          version: '8.1.4',
          uptime: '0天 0小时',
          vmCount: 0,
        };
        setNodes([...nodes, addedNode]);
        setNewNode({
          name: '',
          ip: '',
          port: '8006',
          username: 'root@pam',
          password: '',
          type: 'pve',
          token: ''
        });
        setIsAddingNode(false);
        toast.success('节点添加成功，正在同步节点数据...');
        
        // 异步同步节点数据
        setTimeout(() => {
          fetch('/api/nodes/sync-status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nodeId: data.data.id })
          })
          .then(res => res.json())
          .then(syncData => {
            if (syncData.success) {
              // 重新加载节点数据
              fetch('/api/nodes')
                .then(res => res.json())
                .then(result => {
                  if (result.success) {
                    const formattedNodes: Node[] = result.data.map((node: any) => ({
                      id: node.id,
                      name: node.name || `Node-${node.ip}`,
                      status: node.status || 'offline',
                      cpuCores: node.cpuCores || 24,
                      cpuUsage: node.cpuUsage || 0,
                      totalMemory: node.totalMemory || 128,
                      memoryUsage: node.memoryUsage || 0,
                      totalDisk: node.totalDisk || 2048,
                      diskUsage: node.diskUsage || 0,
                      ip: node.ip,
                      version: node.version || '8.1.4',
                      uptime: node.uptime || '0天 0小时',
                      vmCount: node.vmCount || 0,
                    }));
                    setNodes(formattedNodes);
                    toast.success('节点数据同步完成');
                  }
                });
            } else {
              toast.error(`节点同步失败: ${syncData.error || '未知错误'}`);
            }
          })
          .catch(() => {
            // 忽略同步错误，节点可能离线
          });
        }, 1000);
      } else {
        toast.error(data.message || '添加节点失败');
      }
    })
    .catch(() => {
      toast.error('网络错误，无法添加节点');
    });
  };

  const handleRefreshNode = async (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;
    
    toast.loading(`正在同步节点 ${node.name} 的数据...`);
    
    try {
      // 1. 先同步节点状态
      const statusRes = await fetch('/api/nodes/sync-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodeId })
      });
      const statusData = await statusRes.json();
      
      if (!statusData.success) {
        toast.error(`同步节点状态失败: ${statusData.error || '未知错误'}`);
        return;
      }
      
      // 2. 同步虚拟机列表
      const vmsRes = await fetch('/api/nodes/sync-vms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodeId })
      });
      const vmsData = await vmsRes.json();
      
      // 3. 重新加载节点数据
      const response = await fetch('/api/nodes');
      const data = await response.json();
      
      if (data.success) {
        // 转换后端数据格式到前端需要的格式
        const formattedNodes: Node[] = data.data.map((node: any) => ({
          id: node.id,
          name: node.name || `Node-${node.ip}`,
          status: node.status || 'offline',
          cpuCores: node.cpuCores || 24,
          cpuUsage: node.cpuUsage || 0,
          totalMemory: node.totalMemory || 128,
          memoryUsage: node.memoryUsage || 0,
          totalDisk: node.totalDisk || 2048,
          diskUsage: node.diskUsage || 0,
          ip: node.ip,
          version: node.version || '8.1.4',
          uptime: node.uptime || '0天 0小时',
          vmCount: node.vmCount || 0,
        }));
        setNodes(formattedNodes);
        
        const vmMsg = vmsData.success ? `, 同步了 ${vmsData.data?.length || 0} 台虚拟机` : '';
        toast.success(`节点 ${node.name} 数据同步成功${vmMsg}`);
      }
    } catch (error) {
      console.error('刷新节点失败:', error);
      toast.error('网络错误，同步失败');
    }
  };

  const handleSyncFromPVE = async () => {
    try {
      toast.loading('正在从 PVE 节点同步数据...');

      // 同步所有在线节点
      const onlineNodes = nodes.filter(node => node.status === 'online');
      
      if (onlineNodes.length === 0) {
        toast.info('没有在线的节点可以同步');
        return;
      }

      // 逐个同步节点
      for (const node of onlineNodes) {
        try {
          // 同步节点状态
          await fetch('/api/nodes/sync-status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nodeId: node.id })
          });
          
          // 同步虚拟机
          await fetch('/api/nodes/sync-vms', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nodeId: node.id })
          });
        } catch (error) {
          console.error(`同步节点 ${node.name} 失败:`, error);
        }
      }

      // 重新加载节点数据
      const response = await fetch('/api/nodes');
      const data = await response.json();
      if (data.success) {
        setNodes(data.data);
      }

      toast.success('PVE 数据同步完成');
    } catch (error) {
      console.error('同步失败:', error);
      toast.error('PVE 数据同步失败');
    }
  };

  const handleMaintenanceMode = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;
    
    const newStatus = node.status === 'maintenance' ? 'online' : 'maintenance';
    
    fetch(`/api/nodes/${nodeId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        setNodes(
          nodes.map((node) =>
            node.id === nodeId ? { ...node, status: newStatus } : node
          )
        );
        toast.success('维护模式状态已更新');
      } else {
        toast.error('操作失败');
      }
    })
    .catch(() => {
      toast.error('网络错误');
    });
  };

  const handleDeleteNode = (nodeId: string) => {
    if (!confirm('确定要删除该节点吗？此操作不可恢复。')) return;
    fetch(`/api/nodes/${nodeId}`, {
      method: 'DELETE'
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setNodes(nodes.filter(n => n.id !== nodeId));
          toast.success('节点已删除');
        } else {
          toast.error(data.message || '删除失败');
        }
      })
      .catch(() => {
        toast.error('网络错误');
      });
  };

  const handleEditNode = (nodeId: string, config: Partial<Node>) => {
    fetch(`/api/nodes/${nodeId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setNodes(nodes.map(n => n.id === nodeId ? { ...n, ...config } : n));
          toast.success('节点配置已更新');
        } else {
          toast.error(data.message || '更新失败');
        }
      })
      .catch(() => {
        toast.error('网络错误');
      });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-green-100 text-green-800';
      case 'offline':
        return 'bg-red-100 text-red-800';
      case 'maintenance':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'online':
        return '在线';
      case 'offline':
        return '离线';
      case 'maintenance':
        return '维护中';
      default:
        return status;
    }
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">节点管理</h1>
          <p className="text-gray-600 mt-1">管理和监控所有PVE节点</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleSyncFromPVE} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            从 PVE 同步
          </Button>
          <Button onClick={() => setIsAddingNode(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            添加节点
          </Button>
        </div>
      </div>

      {/* 节点列表 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {nodes.map((node) => (
          <Card key={node.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Server className="w-5 h-5" />
                    {node.name}
                  </CardTitle>
                  <CardDescription>{node.ip}</CardDescription>
                </div>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(
                    node.status
                  )}`}
                >
                  {getStatusText(node.status)}
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* 操作按钮 */}
              <div className="flex gap-2 pt-2 border-t">
                <Button size="sm" variant="outline" onClick={() => handleMaintenanceMode(node.id)}>
                  {node.status === 'maintenance' ? '退出维护' : '进入维护'}
                </Button>
                <Button size="sm" variant="outline" onClick={() => {
                  const newName = prompt('输入新名称', node.name);
                  if (newName) handleEditNode(node.id, { name: newName });
                }}>
                  编辑
                </Button>
                <Button size="sm" variant="destructive" onClick={() => handleDeleteNode(node.id)}>
                  删除
                </Button>
              </div>
              {/* 资源使用 */}
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 text-sm">
                      <Cpu className="w-4 h-4 text-gray-600" />
                      <span className="font-medium">CPU</span>
                    </div>
                    <span className="text-sm">
                      {node.cpuUsage.toFixed(1)}% / {node.cpuCores}核
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all"
                      style={{ width: `${node.cpuUsage}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 text-sm">
                      <MemoryStick className="w-4 h-4 text-gray-600" />
                      <span className="font-medium">内存</span>
                    </div>
                    <span className="text-sm">
                      {node.memoryUsage.toFixed(1)}% / {node.totalMemory}GB
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full transition-all"
                      style={{ width: `${node.memoryUsage}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2 text-sm">
                      <HardDrive className="w-4 h-4 text-gray-600" />
                      <span className="font-medium">磁盘</span>
                    </div>
                    <span className="text-sm">
                      {node.diskUsage.toFixed(1)}% / {node.totalDisk}GB
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{ width: `${node.diskUsage}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* 节点信息 */}
              <div className="grid grid-cols-2 gap-3 pt-4 border-t">
                <div>
                  <p className="text-xs text-gray-600">PVE版本</p>
                  <p className="text-sm font-medium">{node.version}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">运行时间</p>
                  <p className="text-sm font-medium">{node.uptime}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">虚拟机数量</p>
                  <p className="text-sm font-medium">{node.vmCount}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">IP地址</p>
                  <p className="text-sm font-mono">{node.ip}</p>
                </div>
              </div>

              {/* 操作按钮 */}
              <div className="flex gap-2 pt-4 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleRefreshNode(node.id)}
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  刷新
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newName = prompt('输入新节点名称', node.name);
                    if (newName) handleEditNode(node.id, { name: newName });
                  }}
                >
                  <Settings className="w-4 h-4 mr-2" />
                  配置
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleMaintenanceMode(node.id)}
                >
                  <AlertCircle className="w-4 h-4 mr-2" />
                  {node.status === 'maintenance' ? '退出维护' : '维护模式'}
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDeleteNode(node.id)}
                >
                  删除
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 添加节点表单 */}
      {isAddingNode && (
        <Card>
          <CardHeader>
            <CardTitle>添加PVE节点</CardTitle>
            <CardDescription>添加新的Proxmox VE节点到管理系统</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">节点名称</label>
                <Input
                  placeholder="例如: PVE-Node-04"
                  value={newNode.name}
                  onChange={(e) => setNewNode({ ...newNode, name: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">IP地址</label>
                  <Input
                    placeholder="例如: 192.168.1.13"
                    value={newNode.ip}
                    onChange={(e) => setNewNode({ ...newNode, ip: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">端口</label>
                  <Input
                    placeholder="8006"
                    value={newNode.port}
                    onChange={(e) => setNewNode({ ...newNode, port: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">用户名</label>
                  <Input
                    placeholder="root"
                    value={newNode.username}
                    onChange={(e) => setNewNode({ ...newNode, username: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">密码</label>
                  <Input
                    type="password"
                    placeholder="PVE管理员密码"
                    value={newNode.password}
                    onChange={(e) => setNewNode({ ...newNode, password: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleAddNode}>
                  <Plus className="w-4 h-4 mr-2" />
                  添加节点
                </Button>
                <Button variant="outline" onClick={() => setIsAddingNode(false)}>
                  取消
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
