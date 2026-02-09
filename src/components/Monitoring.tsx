import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Cpu, HardDrive, Activity, Network, TrendingUp, AlertTriangle, Settings } from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import AlertSettings from './AlertSettings';

interface MonitoringProps {
  vmId: string;
  status: string;
}

// 生成模拟历史数据
const generateHistoryData = (hours: number = 24) => {
  const data = [];
  const now = new Date();
  for (let i = hours; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 3600000);
    data.push({
      time: time.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      cpu: Math.random() * 60 + 10,
      memory: Math.random() * 40 + 40,
      disk: 60 + Math.random() * 10,
      networkIn: Math.random() * 10,
      networkOut: Math.random() * 8,
    });
  }
  return data;
};

// 告警阈值配置
const ALERT_THRESHOLDS = {
  cpu: 80,
  memory: 85,
  disk: 90,
  network: 50,
};

export default function Monitoring({ vmId, status }: MonitoringProps) {
  const [timeRange, setTimeRange] = useState<'1h' | '6h' | '24h' | '7d'>('24h');
  const [historyData, setHistoryData] = useState(generateHistoryData(24));
  const [alerts, setAlerts] = useState([
    { id: '1', type: 'warning', metric: 'CPU', value: 85, threshold: 80, time: '10:30' },
    { id: '2', type: 'info', metric: 'Memory', value: 78, threshold: 85, time: '09:15' },
  ]);

  const [currentStats, setCurrentStats] = useState({
    cpu: 45,
    memory: 68,
    disk: 68,
    networkIn: 1.2,
    networkOut: 0.8,
  });

  // 更新时间范围
  useEffect(() => {
    const hours = timeRange === '1h' ? 1 : timeRange === '6h' ? 6 : timeRange === '24h' ? 24 : 168;
    setHistoryData(generateHistoryData(hours));
  }, [timeRange]);

  // 模拟实时数据更新
  useEffect(() => {
    if (status !== 'running') return;

    const interval = setInterval(() => {
      setCurrentStats({
        cpu: Math.random() * 60 + 10,
        memory: Math.random() * 40 + 40,
        disk: 68,
        networkIn: Math.random() * 10,
        networkOut: Math.random() * 8,
      });

      // 更新历史数据
      setHistoryData(prev => {
        const newData = [...prev.slice(1)];
        const now = new Date();
        newData.push({
          time: now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
          cpu: Math.random() * 60 + 10,
          memory: Math.random() * 40 + 40,
          disk: 60 + Math.random() * 10,
          networkIn: Math.random() * 10,
          networkOut: Math.random() * 8,
        });
        return newData;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [status]);

  // 检查告警
  const getAlertStatus = (metric: keyof typeof ALERT_THRESHOLDS, value: number) => {
    if (value >= ALERT_THRESHOLDS[metric]) {
      return 'critical';
    } else if (value >= ALERT_THRESHOLDS[metric] * 0.9) {
      return 'warning';
    }
    return 'normal';
  };

  const getAlertColor = (status: string) => {
    switch (status) {
      case 'critical':
        return 'text-red-600';
      case 'warning':
        return 'text-yellow-600';
      default:
        return 'text-green-600';
    }
  };

  const getBarColor = (metric: keyof typeof ALERT_THRESHOLDS, value: number) => {
    const alertStatus = getAlertStatus(metric, value);
    switch (alertStatus) {
      case 'critical':
        return '#dc2626';
      case 'warning':
        return '#ca8a04';
      default:
        return '#22c55e';
    }
  };

  return (
    <div className="space-y-6">
      {/* 时间范围选择器 */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {(['1h', '6h', '24h', '7d'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                timeRange === range
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            onClick={() => alert('告警配置功能即将推出')}
          >
            <AlertTriangle className="w-4 h-4" />
            配置告警
          </button>
        </div>
      </div>

      {/* 实时统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* CPU */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Cpu className={`w-5 h-5 ${getAlertColor('cpu', currentStats.cpu)}`} />
                <span className="text-sm font-medium text-gray-600">CPU使用率</span>
              </div>
              <TrendingUp className="w-4 h-4 text-gray-400" />
            </div>
            <div className="text-3xl font-bold mb-2">{currentStats.cpu.toFixed(1)}%</div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="h-2 rounded-full transition-all"
                style={{ width: `${currentStats.cpu}%`, backgroundColor: getBarColor('cpu', currentStats.cpu) }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">阈值: {ALERT_THRESHOLDS.cpu}%</p>
          </CardContent>
        </Card>

        {/* 内存 */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Activity className={`w-5 h-5 ${getAlertColor('memory', currentStats.memory)}`} />
                <span className="text-sm font-medium text-gray-600">内存使用率</span>
              </div>
              <TrendingUp className="w-4 h-4 text-gray-400" />
            </div>
            <div className="text-3xl font-bold mb-2">{currentStats.memory.toFixed(1)}%</div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="h-2 rounded-full transition-all"
                style={{ width: `${currentStats.memory}%`, backgroundColor: getBarColor('memory', currentStats.memory) }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">阈值: {ALERT_THRESHOLDS.memory}%</p>
          </CardContent>
        </Card>

        {/* 磁盘 */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <HardDrive className={`w-5 h-5 ${getAlertColor('disk', currentStats.disk)}`} />
                <span className="text-sm font-medium text-gray-600">磁盘使用率</span>
              </div>
              <TrendingUp className="w-4 h-4 text-gray-400" />
            </div>
            <div className="text-3xl font-bold mb-2">{currentStats.disk.toFixed(1)}%</div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="h-2 rounded-full transition-all"
                style={{ width: `${currentStats.disk}%`, backgroundColor: getBarColor('disk', currentStats.disk) }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">阈值: {ALERT_THRESHOLDS.disk}%</p>
          </CardContent>
        </Card>

        {/* 网络 */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Network className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-gray-600">网络流量</span>
              </div>
              <TrendingUp className="w-4 h-4 text-gray-400" />
            </div>
            <div className="text-2xl font-bold mb-2">
              ↑ {currentStats.networkIn.toFixed(1)} MB/s
            </div>
            <div className="text-sm text-gray-500">
              ↓ {currentStats.networkOut.toFixed(1)} MB/s
            </div>
            <p className="text-xs text-gray-500 mt-2">实时监控</p>
          </CardContent>
        </Card>
      </div>

      {/* 历史数据图表 */}
      <Card>
        <CardHeader>
          <CardTitle>资源使用趋势</CardTitle>
          <CardDescription>虚拟机历史资源使用情况</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview">总览</TabsTrigger>
              <TabsTrigger value="cpu">CPU</TabsTrigger>
              <TabsTrigger value="memory">内存</TabsTrigger>
              <TabsTrigger value="network">网络</TabsTrigger>
              <TabsTrigger value="alerts">告警设置</TabsTrigger>
            </TabsList>

            {/* 总览图表 */}
            <TabsContent value="overview">
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={historyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="cpu" stackId="1" stroke="#3b82f6" fill="#3b82f6" name="CPU %" />
                    <Area type="monotone" dataKey="memory" stackId="2" stroke="#10b981" fill="#10b981" name="Memory %" />
                    <Area type="monotone" dataKey="disk" stackId="3" stroke="#f59e0b" fill="#f59e0b" name="Disk %" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            {/* CPU图表 */}
            <TabsContent value="cpu">
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={historyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="cpu" stroke="#3b82f6" strokeWidth={2} name="CPU 使用率 %" />
                    <Line type="monotone" dataKey={() => ALERT_THRESHOLDS.cpu} stroke="#dc2626" strokeDasharray="5 5" name="告警阈值" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            {/* 内存图表 */}
            <TabsContent value="memory">
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={historyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="memory" stroke="#10b981" strokeWidth={2} name="内存使用率 %" />
                    <Line type="monotone" dataKey={() => ALERT_THRESHOLDS.memory} stroke="#dc2626" strokeDasharray="5 5" name="告警阈值" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            {/* 网络图表 */}
            <TabsContent value="network">
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={historyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="networkIn" fill="#3b82f6" name="网络入流量 (MB/s)" />
                    <Bar dataKey="networkOut" fill="#10b981" name="网络出流量 (MB/s)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>

            {/* 告警设置 */}
            <TabsContent value="alerts">
              <AlertSettings />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* 告警历史 */}
      <Card>
        <CardHeader>
          <CardTitle>告警历史</CardTitle>
          <CardDescription>最近的告警记录</CardDescription>
        </CardHeader>
        <CardContent>
          {alerts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <AlertTriangle className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>暂无告警记录</p>
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    alert.type === 'warning'
                      ? 'bg-yellow-50 border-yellow-200'
                      : 'bg-blue-50 border-blue-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <AlertTriangle
                      className={`w-5 h-5 ${
                        alert.type === 'warning' ? 'text-yellow-600' : 'text-blue-600'
                      }`}
                    />
                    <div>
                      <p className="font-medium">
                        {alert.metric} 使用率 {alert.value.toFixed(1)}% 超过阈值 {alert.threshold}%
                      </p>
                      <p className="text-sm text-gray-500">{alert.time}</p>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      alert.type === 'warning'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {alert.type === 'warning' ? '警告' : '信息'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
