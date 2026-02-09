import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { ArrowLeft, Server, HardDrive, Cpu, Activity, Check, Plus, X, Save, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useVMStore } from '../store/vmStore';

interface Node {
  id: string;
  name: string;
  ip: string;
  status: string;
  cpuCores?: number;
  totalMemory?: number;
  totalDisk?: number;
  version?: string;
  uptime?: string;
  vmCount?: number;
}

export default function VMCreate() {
  const navigate = useNavigate();
  const createVM = useVMStore((state) => state.createVM);
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    // 基本信息
    name: '',
    description: '',
    nodeId: '',

    // 资源配置
    cpu: 2,
    cpuType: 'host',
    memory: 4,
    disk: 50,
    storageId: 'local-lvm',

    // 系统配置
    os: 'ubuntu-22.04',
    isoImage: '',
    bios: 'UEFI',
    bootOrder: ['sata0', 'net0'],

    // 网络配置
    network: 'bridge',
    networkModel: 'virtio',
    bridge: 'vmbr0',
    ipAddress: '',
    ipMask: '255.255.255.0',
    gateway: '',
    dns: '8.8.8.8',

    // 云初始化
    cloudInit: true,
    sshPublicKey: '',
    cloudUserName: '',
    cloudPassword: '',
  });

  // 获取节点列表
  useEffect(() => {
    const fetchNodes = async () => {
      try {
        const response = await fetch('/api/nodes');
        const result = await response.json();
        if (result.success && result.data) {
          setNodes(result.data);
          // 默认选择第一个在线节点
          const onlineNode = result.data.find((node: Node) => node.status === 'online');
          if (onlineNode) {
            setFormData(prev => ({ ...prev, nodeId: onlineNode.id }));
          }
        } else {
          toast.error('获取节点列表失败');
        }
      } catch (error) {
        console.error('获取节点失败:', error);
        toast.error('网络连接失败，无法获取节点列表');
      } finally {
        setLoading(false);
      }
    };

    fetchNodes();
  }, []);

  const steps = [
    { id: 1, title: '基本信息', icon: Server },
    { id: 2, title: '资源配置', icon: Cpu },
    { id: 3, title: '系统配置', icon: Activity },
    { id: 4, title: '网络设置', icon: HardDrive },
    { id: 5, title: '云初始化', icon: Check },
    { id: 6, title: '确认创建', icon: Check },
  ];

  const storages = [
    { id: 'local-lvm', name: 'local-lvm', type: 'LVM', total: 1024, used: 512 },
    { id: 'local-zfs', name: 'local-zfs', type: 'ZFS', total: 2048, used: 768 },
    { id: 'nfs-storage', name: 'nfs-storage', type: 'NFS', total: 5000, used: 2000 },
  ];

  const bridges = [
    { id: 'vmbr0', name: 'vmbr0', description: 'Primary Network Bridge' },
    { id: 'vmbr1', name: 'vmbr1', description: 'Secondary Network Bridge' },
  ];

  const cpuTypes = [
    { id: 'host', name: 'Host CPU passthrough', description: 'Best performance' },
    { id: 'kvm64', name: 'kvm64', description: 'Compatible mode' },
    { id: 'qemu64', name: 'qemu64', description: 'Basic emulation' },
  ];

  const isoImages = [
    { id: 'ubuntu-22.04.iso', name: 'Ubuntu 22.04 LTS ISO' },
    { id: 'centos-8.iso', name: 'CentOS 8 Stream ISO' },
    { id: 'windows-11.iso', name: 'Windows 11 ISO' },
  ];

  const osTemplates = [
    { id: 'ubuntu-22.04', name: 'Ubuntu 22.04 LTS', icon: '🐧' },
    { id: 'ubuntu-20.04', name: 'Ubuntu 20.04 LTS', icon: '🐧' },
    { id: 'centos-8', name: 'CentOS 8 Stream', icon: '🐎' },
    { id: 'debian-11', name: 'Debian 11 Bullseye', icon: '🐦' },
    { id: 'windows-11', name: 'Windows 11', icon: '🪟' },
  ];

  const handleNext = () => {
    if (step < steps.length) {
      setStep(step + 1);
    }
  };

  const handlePrevious = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await createVM(formData);
      toast.success('虚拟机创建成功！');
      navigate('/vms');
    } catch (error) {
      console.error('创建VM失败:', error);
      toast.error('创建虚拟机失败，请重试');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center gap-4">
        <Link to="/vms">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">创建虚拟机</h1>
          <p className="text-gray-600 mt-1">按照向导步骤创建新的虚拟机实例</p>
        </div>
      </div>

      {/* 步骤指示器 */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            {steps.map((s, index) => {
              const Icon = s.icon;
              const isCompleted = step > s.id;
              const isCurrent = step === s.id;
              return (
                <div key={s.id} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        isCompleted
                          ? 'bg-green-500 text-white'
                          : isCurrent
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {isCompleted ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                    </div>
                    <span
                      className={`text-sm mt-2 ${
                        isCurrent ? 'font-semibold text-blue-600' : 'text-gray-600'
                      }`}
                    >
                      {s.title}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`flex-1 h-1 mx-4 ${
                        isCompleted ? 'bg-green-500' : 'bg-gray-200'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* 步骤内容 */}
      <Card>
        <CardHeader>
          <CardTitle>{steps[step - 1].title}</CardTitle>
          <CardDescription>
            {step === 1 && '填写虚拟机的基本信息和选择节点'}
            {step === 2 && '配置虚拟机的CPU、内存和磁盘资源'}
            {step === 3 && '选择操作系统模板和启动配置'}
            {step === 4 && '配置网络连接和IP地址'}
            {step === 5 && '设置云初始化和SSH密钥'}
            {step === 6 && '确认所有配置信息并创建虚拟机'}
          </CardDescription>
        </CardHeader>

        {/* 步骤1：基本信息 */}
        {step === 1 && (
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">虚拟机名称</label>
              <Input
                placeholder="例如: web-server-01"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
              <p className="text-sm text-gray-600">虚拟机名称必须唯一，只能包含字母、数字和连字符</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">描述（可选）</label>
              <textarea
                placeholder="简要描述虚拟机的用途"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">选择节点</label>
              {loading ? (
                <div className="flex items-center justify-center p-8">
                  <Loader2 className="w-6 h-6 animate-spin mr-2" />
                  <span>加载节点列表中...</span>
                </div>
              ) : nodes.length === 0 ? (
                <div className="text-center p-8 text-gray-500">
                  暂无可用节点，请先在节点管理中添加节点
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {nodes.map((node) => (
                    <button
                      key={node.id}
                      onClick={() => setFormData({ ...formData, nodeId: node.id })}
                      className={`p-4 border-2 rounded-lg text-left transition-all ${
                        formData.nodeId === node.id
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{node.name}</span>
                        <span className={`w-2 h-2 rounded-full ${
                          node.status === 'online' ? 'bg-green-500' : 
                          node.status === 'maintenance' ? 'bg-yellow-500' : 'bg-red-500'
                        }`} />
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>IP: {node.ip}</p>
                        <p>状态: {
                          node.status === 'online' ? '在线' : 
                          node.status === 'maintenance' ? '维护中' : '离线'
                        }</p>
                        {node.cpuCores && <p>CPU: {node.cpuCores}核</p>}
                        {node.totalMemory && <p>内存: {Math.round(node.totalMemory/1024)}GB</p>}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        )}

        {/* 步骤2：资源配置 */}
        {step === 2 && (
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">CPU核心数</label>
                <Input
                  type="number"
                  min="1"
                  max="64"
                  value={formData.cpu}
                  onChange={(e) => setFormData({ ...formData, cpu: parseInt(e.target.value) })}
                />
                <p className="text-sm text-gray-600">选择CPU核心数 (1-64)</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">CPU类型</label>
                <select
                  value={formData.cpuType}
                  onChange={(e) => setFormData({ ...formData, cpuType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  {cpuTypes.map((type) => (
                    <option key={type.id} value={type.id}>{type.name} - {type.description}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">内存大小 (GB)</label>
              <Input
                type="number"
                min="1"
                max="128"
                value={formData.memory}
                onChange={(e) => setFormData({ ...formData, memory: parseInt(e.target.value) })}
              />
              <p className="text-sm text-gray-600">选择内存大小 (1-128 GB)</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">存储位置</label>
              <div className="grid grid-cols-3 gap-4">
                {storages.map((storage) => (
                  <button
                    key={storage.id}
                    onClick={() => setFormData({ ...formData, storageId: storage.id })}
                    className={`p-4 border-2 rounded-lg text-left transition-all ${
                      formData.storageId === storage.id
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="font-medium">{storage.name}</div>
                    <div className="text-sm text-gray-600 mt-1">
                      {storage.type} - {storage.total - storage.used} GB 可用
                    </div>
                    <div className="text-xs text-gray-500 mt-2">
                      已使用: {Math.round((storage.used / storage.total) * 100)}%
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">磁盘大小 (GB)</label>
              <Input
                type="number"
                min="20"
                max="1000"
                value={formData.disk}
                onChange={(e) => setFormData({ ...formData, disk: parseInt(e.target.value) })}
              />
              <p className="text-sm text-gray-600">选择磁盘大小 (20-1000 GB)</p>
            </div>
          </CardContent>
        )}

        {/* 步骤3：系统配置 */}
        {step === 3 && (
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">操作系统模板</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {osTemplates.map((os) => (
                  <button
                    key={os.id}
                    onClick={() => setFormData({ ...formData, os: os.id })}
                    className={`p-4 border-2 rounded-lg text-left transition-all ${
                      formData.os === os.id
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{os.icon}</span>
                      <span className="font-medium">{os.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">网络类型</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setFormData({ ...formData, network: 'bridge' })}
                  className={`p-4 border-2 rounded-lg text-left transition-all ${
                    formData.network === 'bridge'
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="font-medium">桥接网络</div>
                  <div className="text-sm text-gray-600 mt-1">
                    直接连接到物理网络
                  </div>
                </button>
                <button
                  onClick={() => setFormData({ ...formData, network: 'nat' })}
                  className={`p-4 border-2 rounded-lg text-left transition-all ${
                    formData.network === 'nat'
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="font-medium">NAT网络</div>
                  <div className="text-sm text-gray-600 mt-1">
                    通过NAT访问外部网络
                  </div>
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">BIOS类型</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setFormData({ ...formData, bios: 'UEFI' })}
                  className={`p-4 border-2 rounded-lg text-left transition-all ${
                    formData.bios === 'UEFI'
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="font-medium">UEFI</div>
                  <div className="text-sm text-gray-600 mt-1">
                    现代UEFI引导
                  </div>
                </button>
                <button
                  onClick={() => setFormData({ ...formData, bios: 'BIOS' })}
                  className={`p-4 border-2 rounded-lg text-left transition-all ${
                    formData.bios === 'BIOS'
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="font-medium">Legacy BIOS</div>
                  <div className="text-sm text-gray-600 mt-1">
                    传统BIOS引导
                  </div>
                </button>
              </div>
            </div>
            {formData.isoImage && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">ISO镜像</label>
                <select
                  value={formData.isoImage}
                  onChange={(e) => setFormData({ ...formData, isoImage: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="">选择ISO镜像</option>
                  {isoImages.map((iso) => (
                    <option key={iso.id} value={iso.id}>{iso.name}</option>
                  ))}
                </select>
              </div>
            )}
          </CardContent>
        )}

        {/* 步骤4：网络设置 */}
        {step === 4 && (
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">网络桥接</label>
              <div className="grid grid-cols-2 gap-4">
                {bridges.map((bridge) => (
                  <button
                    key={bridge.id}
                    onClick={() => setFormData({ ...formData, bridge: bridge.id })}
                    className={`p-4 border-2 rounded-lg text-left transition-all ${
                      formData.bridge === bridge.id
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="font-medium">{bridge.name}</div>
                    <div className="text-sm text-gray-600 mt-1">{bridge.description}</div>
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">网络模型</label>
              <select
                value={formData.networkModel}
                onChange={(e) => setFormData({ ...formData, networkModel: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="virtio">VirtIO (推荐，性能最佳)</option>
                <option value="e1000">Intel E1000 (兼容性好)</option>
                <option value="rtl8139">Realtek RTL8139</option>
              </select>
            </div>
            <div className="border-t pt-6">
              <h4 className="font-medium mb-4">静态IP配置（可选）</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">IP地址</label>
                  <Input
                    placeholder="例如: 192.168.1.100"
                    value={formData.ipAddress}
                    onChange={(e) => setFormData({ ...formData, ipAddress: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">子网掩码</label>
                  <Input
                    placeholder="例如: 255.255.255.0"
                    value={formData.ipMask}
                    onChange={(e) => setFormData({ ...formData, ipMask: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">网关</label>
                  <Input
                    placeholder="例如: 192.168.1.1"
                    value={formData.gateway}
                    onChange={(e) => setFormData({ ...formData, gateway: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">DNS服务器</label>
                  <Input
                    placeholder="例如: 8.8.8.8"
                    value={formData.dns}
                    onChange={(e) => setFormData({ ...formData, dns: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        )}

        {/* 步骤5：云初始化 */}
        {step === 5 && (
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h4 className="font-medium">启用云初始化</h4>
                <p className="text-sm text-gray-600">自动配置系统用户和SSH密钥</p>
              </div>
              <button
                onClick={() => setFormData({ ...formData, cloudInit: !formData.cloudInit })}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  formData.cloudInit ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    formData.cloudInit ? 'left-7' : 'left-1'
                  }`}
                />
              </button>
            </div>

            {formData.cloudInit && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">用户名</label>
                    <Input
                      placeholder="例如: ubuntu"
                      value={formData.cloudUserName}
                      onChange={(e) => setFormData({ ...formData, cloudUserName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">密码</label>
                    <Input
                      type="password"
                      placeholder="设置root密码"
                      value={formData.cloudPassword}
                      onChange={(e) => setFormData({ ...formData, cloudPassword: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">SSH公钥</label>
                  <textarea
                    placeholder="粘贴SSH公钥（ssh-rsa ...）"
                    value={formData.sshPublicKey}
                    onChange={(e) => setFormData({ ...formData, sshPublicKey: e.target.value })}
                    rows={4}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm font-mono"
                  />
                  <p className="text-sm text-gray-600">
                    提供SSH公钥后，您可以使用私钥直接登录虚拟机，无需密码
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        )}

        {/* 步骤6：确认创建 */}
        {step === 6 && (
          <CardContent className="space-y-6">
            <div className="bg-gray-50 rounded-lg p-6 space-y-6">
              <div>
                <h4 className="font-medium mb-3">基本信息</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">虚拟机名称</p>
                    <p className="font-medium">{formData.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">节点</p>
                    <p className="font-medium">
                      {nodes.find(n => n.id === formData.nodeId)?.name}
                    </p>
                  </div>
                  {formData.description && (
                    <div className="col-span-2">
                      <p className="text-sm text-gray-600">描述</p>
                      <p className="font-medium">{formData.description}</p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">资源配置</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">CPU</p>
                    <p className="font-medium">{formData.cpu} 核心 ({formData.cpuType})</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">内存</p>
                    <p className="font-medium">{formData.memory} GB</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">磁盘</p>
                    <p className="font-medium">{formData.disk} GB</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">存储</p>
                    <p className="font-medium">{storages.find(s => s.id === formData.storageId)?.name}</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">系统配置</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">操作系统</p>
                    <p className="font-medium">
                      {osTemplates.find(o => o.id === formData.os)?.name}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">BIOS</p>
                    <p className="font-medium">{formData.bios}</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">网络配置</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">网络类型</p>
                    <p className="font-medium capitalize">{formData.network}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">网络模型</p>
                    <p className="font-medium">{formData.networkModel}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">桥接</p>
                    <p className="font-medium">{formData.bridge}</p>
                  </div>
                  {formData.ipAddress && (
                    <div>
                      <p className="text-sm text-gray-600">IP地址</p>
                      <p className="font-medium">{formData.ipAddress}</p>
                    </div>
                  )}
                </div>
              </div>

              {formData.cloudInit && (
                <div>
                  <h4 className="font-medium mb-3">云初始化</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">用户名</p>
                      <p className="font-medium">{formData.cloudUserName || '默认'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">SSH密钥</p>
                      <p className="font-medium">
                        {formData.sshPublicKey ? '已配置' : '未配置'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800">
                  <strong>提示：</strong>创建虚拟机可能需要几分钟时间，请耐心等待。创建完成后您可以在虚拟机列表中查看状态。
                </p>
              </div>
            </div>
          </CardContent>
        )}

        <CardFooter className="flex justify-between">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={step === 1}
          >
            上一步
          </Button>
          {step === steps.length ? (
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  创建中...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  创建虚拟机
                </>
              )}
            </Button>
          ) : (
            <Button onClick={handleNext}>
              下一步
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
