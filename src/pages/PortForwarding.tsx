import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import {
  Network,
  Plus,
  Trash2,
  ArrowLeft,
  Save,
  ExternalLink
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

interface PortForwardRule {
  id: string;
  vmId: string;
  name: string;
  protocol: 'tcp' | 'udp';
  hostPort: number;
  vmPort: number;
  enabled: boolean;
  description?: string;
}

export default function PortForwarding() {
  const { id } = useParams<{ id: string }>();
  const [rules, setRules] = useState<PortForwardRule[]>([]);
  const [isAddingRule, setIsAddingRule] = useState(false);
  const [newRule, setNewRule] = useState({
    name: '',
    protocol: 'tcp' as 'tcp' | 'udp',
    hostPort: '',
    vmPort: '',
    description: '',
  });

  useEffect(() => {
    // 模拟加载端口转发规则
    const mockRules: PortForwardRule[] = [
      {
        id: '1',
        vmId: id || '1',
        name: 'Web服务',
        protocol: 'tcp',
        hostPort: 8080,
        vmPort: 80,
        enabled: true,
        description: 'HTTP访问转发',
      },
      {
        id: '2',
        vmId: id || '1',
        name: 'SSH访问',
        protocol: 'tcp',
        hostPort: 2222,
        vmPort: 22,
        enabled: true,
        description: 'SSH访问转发',
      },
    ];
    setRules(mockRules);
  }, [id]);

  const handleAddRule = () => {
    if (!newRule.name || !newRule.hostPort || !newRule.vmPort) {
      toast.error('请填写所有必填字段');
      return;
    }

    const rule: PortForwardRule = {
      id: String(Date.now()),
      vmId: id || '1',
      ...newRule,
      hostPort: parseInt(newRule.hostPort),
      vmPort: parseInt(newRule.vmPort),
      enabled: true,
    };

    setRules([...rules, rule]);
    setNewRule({
      name: '',
      protocol: 'tcp',
      hostPort: '',
      vmPort: '',
      description: '',
    });
    setIsAddingRule(false);
    toast.success('端口转发规则添加成功');
  };

  const handleDeleteRule = (ruleId: string) => {
    if (!confirm('确定要删除此规则吗？')) return;
    setRules(rules.filter((r) => r.id !== ruleId));
    toast.success('端口转发规则删除成功');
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
    return protocol === 'tcp' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800';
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
            <h1 className="text-3xl font-bold text-gray-900">端口转发</h1>
            <p className="text-gray-600 mt-1">管理虚拟机的端口转发规则</p>
          </div>
        </div>
        <Button onClick={() => setIsAddingRule(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          添加规则
        </Button>
      </div>

      {/* 端口转发规则列表 */}
      <Card>
        <CardHeader>
          <CardTitle>转发规则</CardTitle>
          <CardDescription>
            将主机端口转发到虚拟机端口，实现外部访问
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
                    <Network className="w-5 h-5 text-gray-600" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{rule.name}</span>
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${getProtocolColor(
                            rule.protocol
                          )}`}
                        >
                          {rule.protocol.toUpperCase()}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        主机端口 <span className="font-mono font-bold">{rule.hostPort}</span>
                        {' → '}
                        虚拟机端口 <span className="font-mono font-bold">{rule.vmPort}</span>
                      </div>
                      {rule.description && (
                        <p className="text-sm text-gray-500 mt-1">
                          {rule.description}
                        </p>
                      )}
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
                    <Button variant="outline" size="sm">
                      <ExternalLink className="w-4 h-4" />
                    </Button>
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
                <Network className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  暂无端口转发规则
                </h3>
                <p className="text-gray-600">
                  添加您的第一条端口转发规则以实现外部访问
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
            <CardTitle>添加端口转发规则</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">
                  规则名称
                </label>
                <Input
                  placeholder="例如: Web服务"
                  value={newRule.name}
                  onChange={(e) =>
                    setNewRule({ ...newRule, name: e.target.value })
                  }
                />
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
                      protocol: e.target.value as 'tcp' | 'udp',
                    })
                  }
                  className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="tcp">TCP</option>
                  <option value="udp">UDP</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    主机端口
                  </label>
                  <Input
                    type="number"
                    min="1"
                    max="65535"
                    placeholder="例如: 8080"
                    value={newRule.hostPort}
                    onChange={(e) =>
                      setNewRule({ ...newRule, hostPort: e.target.value })
                    }
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    外部访问的端口号
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">
                    虚拟机端口
                  </label>
                  <Input
                    type="number"
                    min="1"
                    max="65535"
                    placeholder="例如: 80"
                    value={newRule.vmPort}
                    onChange={(e) =>
                      setNewRule({ ...newRule, vmPort: e.target.value })
                    }
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    虚拟机内部监听的端口号
                  </p>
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
