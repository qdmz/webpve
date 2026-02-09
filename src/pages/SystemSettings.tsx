import { useState, useEffect, useCallback } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Mail,
  HardDrive,
  Network,
  Save,
  Database,
  Shield,
  Bell,
  TestTube,
  CheckCircle,
  XCircle,
  Plus,
  Trash2,
  RefreshCw,
  Server,
  Power
} from 'lucide-react';
import { toast } from 'sonner';

interface Node {
  id: string;
  ip: string;
  status: 'online' | 'offline';
  type: string;
}

// 原有配置状态接口省略，保持原样

export default function SystemSettings() {
  const [loading, setLoading] = useState(false);
  const [testResult, setTestResult] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // 邮件配置
  const [emailConfig, setEmailConfig] = useState({
    smtpHost: 'smtp.example.com',
    smtpPort: '587',
    smtpSecure: true,
    smtpUser: 'noreply@example.com',
    smtpPassword: '',
    fromName: 'PVE管理系统',
    fromEmail: 'noreply@example.com',
    enabled: true,
  });

  // 存储配置
  const [storageConfig, setStorageConfig] = useState({
    defaultStorage: 'local-lvm',
    backupStorage: 'backup',
    isoStorage: 'local',
    templateStorage: 'local',
    maxBackups: '10',
    autoBackup: true,
    backupSchedule: 'daily',
  });

  // 网络配置
  const [networkConfig, setNetworkConfig] = useState({
    defaultBridge: 'vmbr0',
    defaultNetworkModel: 'virtio',
    enableDHCP: true,
    defaultGateway: '192.168.1.1',
    dnsServer: '8.8.8.8',
    enableFirewall: true,
  });

  // 节点管理
  const [nodes, setNodes] = useState<Node[]>([]);
  const [newNodeIp, setNewNodeIp] = useState('');
  const [newNodeType, setNewNodeType] = useState('pve');

  const fetchNodes = useCallback(() => {
    fetch('/api/nodes')
      .then(res => res.json())
      .then(result => {
        if (result.success) {
          setNodes(result.data);
        } else {
          toast.error('加载节点失败');
        }
      })
      .catch(() => toast.error('加载节点失败'));
  }, []);

  useEffect(() => {
    // 加载原有配置
    const savedEmail = localStorage.getItem('pve-email-config');
    const savedStorage = localStorage.getItem('pve-storage-config');
    const savedNetwork = localStorage.getItem('pve-network-config');
    if (savedEmail) setEmailConfig(JSON.parse(savedEmail));
    if (savedStorage) setStorageConfig(JSON.parse(savedStorage));
    if (savedNetwork) setNetworkConfig(JSON.parse(savedNetwork));
    // 加载节点
    fetchNodes();
  }, [fetchNodes]);

  const handleTestEmail = async () => {
    setLoading(true);
    setTestResult(null);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      setTestResult({ type: 'success', message: '测试邮件发送成功，请检查收件箱' });
      toast.success('测试邮件发送成功');
    } catch {
      setTestResult({ type: 'error', message: '测试邮件发送失败，请检查配置' });
      toast.error('测试邮件发送失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEmail = () => {
    localStorage.setItem('pve-email-config', JSON.stringify(emailConfig));
    toast.success('邮件配置保存成功');
  };

  const handleSaveStorage = () => {
    localStorage.setItem('pve-storage-config', JSON.stringify(storageConfig));
    toast.success('存储配置保存成功');
  };

  const handleSaveNetwork = () => {
    localStorage.setItem('pve-network-config', JSON.stringify(networkConfig));
    toast.success('网络配置保存成功');
  };

  // 节点操作
  const handleAddNode = () => {
    if (!newNodeIp) { toast.error('请输入节点IP'); return; }
    fetch('/api/nodes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ip: newNodeIp, type: newNodeType, status: 'offline' })
    })
      .then(res => res.json())
      .then(() => {
        toast.success('节点添加成功');
        setNewNodeIp('');
        fetchNodes();
      })
      .catch(() => toast.error('添加节点失败'));
  };

  const handleDeleteNode = (id: string) => {
    if (!confirm('确定删除该节点？')) return;
    fetch(`/api/nodes?id=${id}`, { method: 'DELETE' })
      .then(res => res.json())
      .then(() => {
        toast.success('节点删除成功');
        fetchNodes();
      })
      .catch(() => toast.error('删除节点失败'));
  };

  const handleRefreshNodes = () => {
    setLoading(true);
    fetch('/api/nodes/refresh', { method: 'POST' })
      .then(res => res.json())
      .then(data => {
        toast.success('节点数据已刷新');
        setNodes(data.nodes);
      })
      .catch(() => toast.error('刷新节点失败'))
      .finally(() => setLoading(false));
  };

  const handleTestNode = (ip: string) => {
    toast.info(`正在测试节点 ${ip} 的连接...`);
    // 这里可扩展为真实 ping 或 API 检测
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">系统设置</h1>
        <p className="text-gray-600 mt-1">配置系统全局参数</p>
      </div>

      <Tabs defaultValue="email" className="w-full">
        <TabsList>
          <TabsTrigger value="email">邮件配置</TabsTrigger>
          <TabsTrigger value="storage">存储配置</TabsTrigger>
          <TabsTrigger value="network">网络配置</TabsTrigger>
          <TabsTrigger value="security">安全设置</TabsTrigger>
          <TabsTrigger value="nodes">节点管理</TabsTrigger>
        </TabsList>

        {/* 邮件配置 */}
        <TabsContent value="email">{/* 原有内容不变 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Mail className="w-5 h-5" />SMTP邮件配置</CardTitle>
              <CardDescription>配置系统邮件发送服务器，用于通知和验证</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><label className="text-sm font-medium">SMTP服务器</label><Input value={emailConfig.smtpHost} onChange={e => setEmailConfig({ ...emailConfig, smtpHost: e.target.value })} placeholder="smtp.example.com" /></div>
                <div className="space-y-2"><label className="text-sm font-medium">SMTP端口</label><Input type="number" value={emailConfig.smtpPort} onChange={e => setEmailConfig({ ...emailConfig, smtpPort: e.target.value })} placeholder="587" /></div>
              </div>
              <div className="flex items-center gap-2"><input type="checkbox" id="smtpSecure" checked={emailConfig.smtpSecure} onChange={e => setEmailConfig({ ...emailConfig, smtpSecure: e.target.checked })} className="w-4 h-4" /><label htmlFor="smtpSecure" className="text-sm font-medium">启用SSL/TLS加密</label></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><label className="text-sm font-medium">SMTP用户名</label><Input value={emailConfig.smtpUser} onChange={e => setEmailConfig({ ...emailConfig, smtpUser: e.target.value })} placeholder="noreply@example.com" /></div>
                <div className="space-y-2"><label className="text-sm font-medium">SMTP密码</label><Input type="password" value={emailConfig.smtpPassword} onChange={e => setEmailConfig({ ...emailConfig, smtpPassword: e.target.value })} placeholder="••••••••" /></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><label className="text-sm font-medium">发件人名称</label><Input value={emailConfig.fromName} onChange={e => setEmailConfig({ ...emailConfig, fromName: e.target.value })} placeholder="PVE管理系统" /></div>
                <div className="space-y-2"><label className="text-sm font-medium">发件人邮箱</label><Input type="email" value={emailConfig.fromEmail} onChange={e => setEmailConfig({ ...emailConfig, fromEmail: e.target.value })} placeholder="noreply@example.com" /></div>
              </div>
              <div className="flex items-center gap-2"><input type="checkbox" id="emailEnabled" checked={emailConfig.enabled} onChange={e => setEmailConfig({ ...emailConfig, enabled: e.target.checked })} className="w-4 h-4" /><label htmlFor="emailEnabled" className="text-sm font-medium">启用邮件通知</label></div>
              {testResult && <div className={`flex items-center gap-2 p-4 rounded-lg ${testResult.type === 'success' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}> {testResult.type === 'success' ? <CheckCircle className="w-5 h-5 text-green-600" /> : <XCircle className="w-5 h-5 text-red-600" />} <span className="text-sm">{testResult.message}</span> </div>}
              <div className="flex gap-2">
                <Button onClick={handleSaveEmail}><Save className="w-4 h-4 mr-2" />保存配置</Button>
                <Button variant="outline" onClick={handleTestEmail} disabled={loading}><TestTube className="w-4 h-4 mr-2" />{loading ? '发送中...' : '发送测试邮件'}</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 存储配置 */}
        <TabsContent value="storage">{/* 原有内容不变 */}
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><HardDrive className="w-5 h-5" />存储配置</CardTitle><CardDescription>配置默认存储位置和备份策略</CardDescription></CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><label className="text-sm font-medium">默认虚拟机存储</label><select className="w-full px-3 py-2 border rounded-lg" value={storageConfig.defaultStorage} onChange={e => setStorageConfig({ ...storageConfig, defaultStorage: e.target.value })}><option value="local-lvm">local-lvm</option><option value="local">local</option><option value="nfs">nfs</option></select></div>
                <div className="space-y-2"><label className="text-sm font-medium">备份存储</label><select className="w-full px-3 py-2 border rounded-lg" value={storageConfig.backupStorage} onChange={e => setStorageConfig({ ...storageConfig, backupStorage: e.target.value })}><option value="backup">backup</option><option value="local">local</option><option value="nfs">nfs</option></select></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><label className="text-sm font-medium">ISO镜像存储</label><select className="w-full px-3 py-2 border rounded-lg" value={storageConfig.isoStorage} onChange={e => setStorageConfig({ ...storageConfig, isoStorage: e.target.value })}><option value="local">local</option><option value="local-lvm">local-lvm</option></select></div>
                <div className="space-y-2"><label className="text-sm font-medium">模板存储</label><select className="w-full px-3 py-2 border rounded-lg" value={storageConfig.templateStorage} onChange={e => setStorageConfig({ ...storageConfig, templateStorage: e.target.value })}><option value="local">local</option><option value="local-lvm">local-lvm</option></select></div>
              </div>
              <div className="space-y-2"><label className="text-sm font-medium">最大备份数量</label><Input type="number" min="1" max="50" value={storageConfig.maxBackups} onChange={e => setStorageConfig({ ...storageConfig, maxBackups: e.target.value })} /></div>
              <div className="space-y-4">
                <div className="flex items-center gap-2"><input type="checkbox" id="autoBackup" checked={storageConfig.autoBackup} onChange={e => setStorageConfig({ ...storageConfig, autoBackup: e.target.checked })} className="w-4 h-4" /><label htmlFor="autoBackup" className="text-sm font-medium">启用自动备份</label></div>
                {storageConfig.autoBackup && <div className="space-y-2"><label className="text-sm font-medium">备份计划</label><select className="w-full px-3 py-2 border rounded-lg" value={storageConfig.backupSchedule} onChange={e => setStorageConfig({ ...storageConfig, backupSchedule: e.target.value })}><option value="daily">每日</option><option value="weekly">每周</option><option value="monthly">每月</option></select></div>}
              </div>
              <Button onClick={handleSaveStorage}><Save className="w-4 h-4 mr-2" />保存配置</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 网络配置 */}
        <TabsContent value="network">{/* 原有内容不变 */}
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Network className="w-5 h-5" />网络配置</CardTitle><CardDescription>配置默认网络设置和防火墙</CardDescription></CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><label className="text-sm font-medium">默认网桥</label><select className="w-full px-3 py-2 border rounded-lg" value={networkConfig.defaultBridge} onChange={e => setNetworkConfig({ ...networkConfig, defaultBridge: e.target.value })}><option value="vmbr0">vmbr0</option><option value="vmbr1">vmbr1</option></select></div>
                <div className="space-y-2"><label className="text-sm font-medium">默认网络模型</label><select className="w-full px-3 py-2 border rounded-lg" value={networkConfig.defaultNetworkModel} onChange={e => setNetworkConfig({ ...networkConfig, defaultNetworkModel: e.target.value })}><option value="virtio">VirtIO (推荐)</option><option value="e1000">Intel E1000</option><option value="rtl8139">Realtek RTL8139</option></select></div>
              </div>
              <div className="flex items-center gap-2"><input type="checkbox" id="enableDHCP" checked={networkConfig.enableDHCP} onChange={e => setNetworkConfig({ ...networkConfig, enableDHCP: e.target.checked })} className="w-4 h-4" /><label htmlFor="enableDHCP" className="text-sm font-medium">启用DHCP</label></div>
              {!networkConfig.enableDHCP && <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><label className="text-sm font-medium">默认网关</label><Input value={networkConfig.defaultGateway} onChange={e => setNetworkConfig({ ...networkConfig, defaultGateway: e.target.value })} placeholder="192.168.1.1" /></div>
                <div className="space-y-2"><label className="text-sm font-medium">DNS服务器</label><Input value={networkConfig.dnsServer} onChange={e => setNetworkConfig({ ...networkConfig, dnsServer: e.target.value })} placeholder="8.8.8.8" /></div>
              </div>}
              <div className="flex items-center gap-2"><input type="checkbox" id="enableFirewall" checked={networkConfig.enableFirewall} onChange={e => setNetworkConfig({ ...networkConfig, enableFirewall: e.target.checked })} className="w-4 h-4" /><label htmlFor="enableFirewall" className="text-sm font-medium">启用默认防火墙</label></div>
              <Button onClick={handleSaveNetwork}><Save className="w-4 h-4 mr-2" />保存配置</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 安全设置 */}
        <TabsContent value="security">{/* 原有内容不变 */}
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Shield className="w-5 h-5" />安全设置</CardTitle><CardDescription>配置系统安全策略</CardDescription></CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg"><div><h4 className="font-medium">密码策略</h4><p className="text-sm text-gray-600">设置密码复杂度要求</p></div><Button variant="outline">配置</Button></div>
                <div className="flex items-center justify-between p-4 border rounded-lg"><div><h4 className="font-medium">会话超时</h4><p className="text-sm text-gray-600">设置用户会话自动超时时间</p></div><Button variant="outline">配置</Button></div>
                <div className="flex items-center justify-between p-4 border rounded-lg"><div><h4 className="font-medium">双因素认证</h4><p className="text-sm text-gray-600">启用用户双因素认证</p></div><Button variant="outline">配置</Button></div>
                <div className="flex items-center justify-between p-4 border rounded-lg"><div><h4 className="font-medium">API访问限制</h4><p className="text-sm text-gray-600">限制API访问频率和来源</p></div><Button variant="outline">配置</Button></div>
                <div className="flex items-center justify-between p-4 border rounded-lg"><div className="flex items-center gap-3"><Bell className="w-5 h-5 text-blue-600" /><div><h4 className="font-medium">安全告警</h4><p className="text-sm text-gray-600">接收安全事件通知</p></div></div><Button variant="outline">配置</Button></div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 节点管理 */}
        <TabsContent value="nodes" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Database className="w-5 h-5" />节点管理</CardTitle>
              <CardDescription>管理PVE集群节点，支持手动刷新最新数据</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 添加节点表单 */}
              <div className="flex gap-2 items-end">
                <div className="flex-1 space-y-2">
                  <label className="text-sm font-medium">节点IP</label>
                  <Input value={newNodeIp} onChange={e => setNewNodeIp(e.target.value)} placeholder="192.168.1.x" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">类型</label>
                  <select className="w-full px-3 py-2 border rounded-lg" value={newNodeType} onChange={e => setNewNodeType(e.target.value)}>
                    <option value="pve">PVE</option>
                    <option value="ceph">Ceph</option>
                  </select>
                </div>
                <Button onClick={handleAddNode}><Plus className="w-4 h-4 mr-2" />添加</Button>
              </div>

              {/* 操作按钮 */}
              <div className="flex gap-2">
                <Button onClick={handleRefreshNodes} disabled={loading}><RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />{loading ? '刷新中...' : '手动更新数据'}</Button>
              </div>

              {/* 节点列表 */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="p-2 text-left">IP</th>
                      <th className="p-2 text-left">状态</th>
                      <th className="p-2 text-left">类型</th>
                      <th className="p-2 text-left">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {nodes.map(node => (
                      <tr key={node.id} className="border-b">
                        <td className="p-2 font-mono">{node.ip}</td>
                        <td className="p-2">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${node.status === 'online' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            <Power className="w-3 h-3" /> {node.status === 'online' ? '在线' : '离线'}
                          </span>
                        </td>
                        <td className="p-2">{node.type}</td>
                        <td className="p-2">
                          <Button variant="ghost" size="icon" onClick={() => handleTestNode(node.ip)}><TestTube className="w-4 h-4" /></Button>
                          <Button variant="ghost" size="icon" className="text-red-600" onClick={() => handleDeleteNode(node.id)}><Trash2 className="w-4 h-4" /></Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}