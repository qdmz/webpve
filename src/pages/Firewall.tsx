import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import {
  Shield,
  Plus,
  Trash2,
  ArrowLeft,
  Save
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

interface FirewallRule {
  id: string;
  vmId: string;
  type: 'allow' | 'deny';
  protocol: 'tcp' | 'udp' | 'icmp';
  port?: string;
  source?: string;
  destination?: string;
  enabled: boolean;
  description?: string;
}

export default function Firewall() {
  const { id } = useParams<{ id: string }>();
  const [rules, setRules] = useState<FirewallRule[]>([]);
  const [isAddingRule, setIsAddingRule] = useState(false);
  const [newRule, setNewRule] = useState({
    type: 'allow' as 'allow' | 'deny',
    protocol: 'tcp' as 'tcp' | 'udp' | 'icmp',
    port: '',
    source: '',
    destination: '',
    description: '',
  });

  useEffect(() => {
    // 模拟加载防火墙规则
    const mockRules: FirewallRule[] = [
      {
        id: '1',
        vmId: id || '1',
        type: 'allow',
        protocol: 'tcp',
        port: '22',
        source: '0.0.0.0/0',
        enabled: true,
        description: 'SSH访问',
      },
      {
        id: '2',
        vmId: id || '1',
        type: 'allow',
        protocol: 'tcp',
        port: '80',
        source: '0.0.0.0/0',
        enabled: true,
        description: 'HTTP访问',
      },
      {
        id: '3',
        vmId: id || '1',
        type: 'allow',
        protocol: 'tcp',
        port: '443',
        source: '0.0.0.0/0',
        enabled: true,
        description: 'HTTPS访问',
      },
    ];
    setRules(mockRules);
  }, [id]);

  const handleAddRule = () => {
    if (!newRule.port && newRule.protocol !== 'icmp') {
      toast.error('请输入端口号');
      return;
    }

    const rule: FirewallRule = {
      id: String(Date.now()),
      vmId: id || '1',
      ...newRule,
      enabled: true,
    };

    setRules([...rules, rule]);
    setNewRule({
      type: 'allow',
      protocol: 'tcp',
      port: '',
      source: '',
      destination: '',
      description: '',
    });
    setIsAddingRule(false);
    toast.success('防火墙规则添加成功');
  };

  const handleDeleteRule = (ruleId: string) => {
    if (!confirm('确定要删除此规则吗？')) return;
    setRules(rules.filter((r) => r.id !== ruleId));
    toast.success('防火墙规则删除成功');
  };

  const handleToggleRule = (ruleId: string) => {
    setRules(
      rules.map((r) =>
        r.id === ruleId ? { ...r, enabled: !r.enabled } : r
      )
    );
    toast.success('规则状态已更新');
  };

  const getProtocolColor = (protocol: string) => {
    switch (protocol) {
      case 'tcp':
        return 'bg-blue-100 text-blue-800';
      case 'udp':
        return 'bg-green-100 text-green-800';
      case 'icmp':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    return type === 'allow' ? 'bg-green-500' : 'bg-red-500';
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to={`/vms/${id}`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">防火墙规则</h1>
            <p className="text-gray-600 mt-1">管理虚拟机的防火墙规则</p>
          </div>
        </div>
        <Button onClick={() => setIsAddingRule(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          添加规则
        </Button>
      </div>

      {/* 防火墙规则列表 */}
      <Card>
        <CardHeader>
          <CardTitle>规则列表</CardTitle>
          <CardDescription>
            配置允许或拒绝特定端口的网络流量
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {rules.map((rule) => (
              <div
                key={rule.id}
                className={`border rounded-lg p-4 ${
                  !rule.enabled ? 'opacity-50' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-3 h-3 rounded-full ${getTypeColor(rule.type)}`}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-medium capitalize ${
                            rule.type === 'allow'
                              ? 'text-green-700'
                              : 'text-red-700'
                          }`}
                        >
                          {rule.type === 'allow' ? '允许' : '拒绝'}
                        </span>
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${getProtocolColor(
                            rule.protocol
                          )}`}
                        >
                          {rule.protocol.toUpperCase()}
                        </span>
                        {rule.port && (
                          <span className="font-mono text-sm">
                            端口: {rule.port}
                          </span>
                        )}
                      </div>
                      {rule.description && (
                        <p className="text-sm text-gray-600 mt-1">
                          {rule.description}
                        </p>
                      )}
                      <div className="text-sm text-gray-500 mt-2">
                        <span>源: {rule.source || '0.0.0.0/0'}</span>
                        {rule.destination && (
                          <span className="ml-4">
                            目标: {rule.destination}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleRule(rule.id)}
                      className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                        rule.enabled
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {rule.enabled ? '已启用' : '已禁用'}
                    </button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteRule(rule.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}

            {rules.length === 0 && (
              <div className="text-center py-12">
                <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  暂无防火墙规则
                </h3>
                <p className="text-gray-600">
                  添加您的第一条防火墙规则以保护虚拟机
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 添加规则表单 */}
      {isAddingRule && (
        <Card>
          <CardHeader>
            <CardTitle>添加防火墙规则</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    规则类型
                  </label>
                  <select
                    value={newRule.type}
                    onChange={(e) =>
                      setNewRule({
                        ...newRule,
                        type: e.target.value as 'allow' | 'deny',
                      })
                    }
                    className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="allow">允许</option>
                    <option value="deny">拒绝</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    协议
                  </label>
                  <select
                    value={newRule.protocol}
                    onChange={(e) =>
                      setNewRule({
                        ...newRule,
                        protocol: e.target.value as 'tcp' | 'udp' | 'icmp',
                      })
                    }
                    className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
                  >
                    <option value="tcp">TCP</option>
                    <option value="udp">UDP</option>
                    <option value="icmp">ICMP</option>
                  </select>
                </div>
              </div>

              {newRule.protocol !== 'icmp' && (
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    端口
                  </label>
                  <Input
                    placeholder="例如: 80 或 80,443 或 8000-9000"
                    value={newRule.port}
                    onChange={(e) =>
                      setNewRule({ ...newRule, port: e.target.value })
                    }
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    支持单端口、多端口（逗号分隔）或端口范围
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    源地址
                  </label>
                  <Input
                    placeholder="例如: 0.0.0.0/0 或 192.168.1.0/24"
                    value={newRule.source}
                    onChange={(e) =>
                      setNewRule({ ...newRule, source: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    目标地址
                  </label>
                  <Input
                    placeholder="例如: 192.168.1.100"
                    value={newRule.destination}
                    onChange={(e) =>
                      setNewRule({ ...newRule, destination: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">
                  描述
                </label>
                <Input
                  placeholder="规则描述（可选）"
                  value={newRule.description}
                  onChange={(e) =>
                    setNewRule({ ...newRule, description: e.target.value })
                  }
                />
              </div>

              <div className="flex gap-2">
                <Button onClick={handleAddRule}>
                  <Save className="w-4 h-4 mr-2" />
                  添加规则
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setIsAddingRule(false)}
                >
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
