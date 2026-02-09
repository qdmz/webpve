import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Cpu,
  HardDrive,
  Activity,
  AlertTriangle,
  Bell,
  Mail,
  Slack,
  Save,
  Plus,
  Trash2,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { toast } from 'sonner';

interface AlertRule {
  id: string;
  name: string;
  metric: 'cpu' | 'memory' | 'disk' | 'network';
  threshold: number;
  condition: 'above' | 'below';
  enabled: boolean;
  notifyChannels: ('email' | 'slack' | 'webhook')[];
}

interface NotificationChannel {
  id: string;
  type: 'email' | 'slack' | 'webhook';
  name: string;
  config: Record<string, string>;
  enabled: boolean;
}

export default function AlertSettings() {
  const [rules, setRules] = useState<AlertRule[]>([
    {
      id: '1',
      name: 'CPU高使用率告警',
      metric: 'cpu',
      threshold: 80,
      condition: 'above',
      enabled: true,
      notifyChannels: ['email'],
    },
    {
      id: '2',
      name: '内存高使用率告警',
      metric: 'memory',
      threshold: 85,
      condition: 'above',
      enabled: true,
      notifyChannels: ['email'],
    },
    {
      id: '3',
      name: '磁盘空间不足告警',
      metric: 'disk',
      threshold: 90,
      condition: 'above',
      enabled: true,
      notifyChannels: ['email', 'slack'],
    },
  ]);

  const [channels, setChannels] = useState<NotificationChannel[]>([
    {
      id: '1',
      type: 'email',
      name: '系统管理员',
      config: {
        email: 'admin@example.com',
      },
      enabled: true,
    },
    {
      id: '2',
      type: 'slack',
      name: 'Slack通知频道',
      config: {
        webhook: 'https://hooks.slack.com/services/...',
        channel: '#alerts',
      },
      enabled: false,
    },
  ]);

  const [newRule, setNewRule] = useState<Partial<AlertRule>>({
    name: '',
    metric: 'cpu',
    threshold: 80,
    condition: 'above',
    enabled: true,
    notifyChannels: ['email'],
  });

  const [showAddRule, setShowAddRule] = useState(false);

  const handleAddRule = () => {
    if (!newRule.name || !newRule.threshold) {
      toast.error('请填写完整规则信息');
      return;
    }

    const rule: AlertRule = {
      id: Date.now().toString(),
      name: newRule.name!,
      metric: newRule.metric!,
      threshold: newRule.threshold!,
      condition: newRule.condition!,
      enabled: newRule.enabled!,
      notifyChannels: newRule.notifyChannels!,
    };

    setRules([...rules, rule]);
    setNewRule({
      name: '',
      metric: 'cpu',
      threshold: 80,
      condition: 'above',
      enabled: true,
      notifyChannels: ['email'],
    });
    setShowAddRule(false);
    toast.success('告警规则添加成功');
  };

  const handleDeleteRule = (id: string) => {
    if (confirm('确定要删除此告警规则吗？')) {
      setRules(rules.filter((r) => r.id !== id));
      toast.success('告警规则删除成功');
    }
  };

  const handleToggleRule = (id: string) => {
    setRules(rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
    toast.success('告警规则状态更新成功');
  };

  const handleSaveRules = () => {
    toast.success('告警规则保存成功');
  };

  const getMetricIcon = (metric: string) => {
    switch (metric) {
      case 'cpu':
        return <Cpu className="w-5 h-5" />;
      case 'memory':
        return <Activity className="w-5 h-5" />;
      case 'disk':
        return <HardDrive className="w-5 h-5" />;
      case 'network':
        return <AlertTriangle className="w-5 h-5" />;
      default:
        return <AlertTriangle className="w-5 h-5" />;
    }
  };

  const getMetricLabel = (metric: string) => {
    const labels = {
      cpu: 'CPU使用率',
      memory: '内存使用率',
      disk: '磁盘使用率',
      network: '网络流量',
    };
    return labels[metric as keyof typeof labels] || metric;
  };

  const getChannelIcon = (type: string) => {
    switch (type) {
      case 'email':
        return <Mail className="w-5 h-5" />;
      case 'slack':
        return <Slack className="w-5 h-5" />;
      case 'webhook':
        return <Bell className="w-5 h-5" />;
      default:
        return <Bell className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="rules" className="w-full">
        <TabsList>
          <TabsTrigger value="rules">告警规则</TabsTrigger>
          <TabsTrigger value="channels">通知渠道</TabsTrigger>
        </TabsList>

        {/* 告警规则 */}
        <TabsContent value="rules" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">告警规则</h3>
              <p className="text-sm text-gray-600">配置资源使用率告警阈值</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowAddRule(!showAddRule)}>
                {showAddRule ? <XCircle className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                {showAddRule ? '取消' : '添加规则'}
              </Button>
              <Button onClick={handleSaveRules}>
                <Save className="w-4 h-4 mr-2" />
                保存配置
              </Button>
            </div>
          </div>

          {/* 添加规则表单 */}
          {showAddRule && (
            <Card>
              <CardHeader>
                <CardTitle>添加告警规则</CardTitle>
                <CardDescription>创建新的资源告警规则</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">规则名称</label>
                      <Input
                        placeholder="例如：CPU高使用率告警"
                        value={newRule.name}
                        onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">监控指标</label>
                      <select
                        className="w-full px-3 py-2 border rounded-lg"
                        value={newRule.metric}
                        onChange={(e) => setNewRule({ ...newRule, metric: e.target.value as any })}
                      >
                        <option value="cpu">CPU使用率</option>
                        <option value="memory">内存使用率</option>
                        <option value="disk">磁盘使用率</option>
                        <option value="network">网络流量</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">阈值 (%)</label>
                      <Input
                        type="number"
                        min="1"
                        max="100"
                        placeholder="80"
                        value={newRule.threshold}
                        onChange={(e) => setNewRule({ ...newRule, threshold: parseInt(e.target.value) })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">触发条件</label>
                      <select
                        className="w-full px-3 py-2 border rounded-lg"
                        value={newRule.condition}
                        onChange={(e) => setNewRule({ ...newRule, condition: e.target.value as any })}
                      >
                        <option value="above">高于阈值</option>
                        <option value="below">低于阈值</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handleAddRule}>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      添加规则
                    </Button>
                    <Button variant="outline" onClick={() => setShowAddRule(false)}>
                      取消
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* 规则列表 */}
          <div className="space-y-4">
            {rules.map((rule) => (
              <Card key={rule.id} className={!rule.enabled ? 'opacity-60' : ''}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-lg ${rule.enabled ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'}`}>
                        {getMetricIcon(rule.metric)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold">{rule.name}</h4>
                          {!rule.enabled && (
                            <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded">已禁用</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {getMetricLabel(rule.metric)} {rule.condition === 'above' ? '高于' : '低于'} {rule.threshold}%
                          {rule.notifyChannels.length > 0 && (
                            <span className="ml-2">
                              通过 {rule.notifyChannels.map(c => c).join('、')} 通知
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleRule(rule.id)}
                        className={`p-2 rounded-lg ${rule.enabled ? 'bg-green-100 text-green-600 hover:bg-green-200' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
                      >
                        {rule.enabled ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                      </button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteRule(rule.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* 通知渠道 */}
        <TabsContent value="channels" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">通知渠道</h3>
              <p className="text-sm text-gray-600">配置告警通知的发送方式</p>
            </div>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              添加渠道
            </Button>
          </div>

          <div className="space-y-4">
            {channels.map((channel) => (
              <Card key={channel.id} className={!channel.enabled ? 'opacity-60' : ''}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-lg ${channel.enabled ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-400'}`}>
                        {getChannelIcon(channel.type)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold">{channel.name}</h4>
                          <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded uppercase">
                            {channel.type}
                          </span>
                          {!channel.enabled && (
                            <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded">已禁用</span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {channel.type === 'email' && `收件人: ${channel.config.email}`}
                          {channel.type === 'slack' && `频道: ${channel.config.channel}`}
                          {channel.type === 'webhook' && `Webhook: ${channel.config.webhook?.slice(0, 30)}...`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        className={`p-2 rounded-lg ${channel.enabled ? 'bg-green-100 text-green-600 hover:bg-green-200' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
                        onClick={() => {
                          setChannels(channels.map(c => c.id === channel.id ? { ...c, enabled: !c.enabled } : c));
                          toast.success('通知渠道状态更新成功');
                        }}
                      >
                        {channel.enabled ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                      </button>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
