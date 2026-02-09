import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useVMStore } from '../store/vmStore';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import {
  Server,
  Activity,
  Cpu,
  HardDrive,
  Users,
  Plus,
  ArrowUpRight,
  TrendingUp,
  Clock,
  Power,
  Shield,
  Database,
  Zap
} from 'lucide-react';
import { formatPercent } from '../lib/utils';

export default function Dashboard() {
  const user = useAuthStore((state) => state.user);
  const { vms, fetchVMs, loading, error } = useVMStore();
  const [stats, setStats] = useState({
    totalUsers: 156,
    totalVMs: 0,
    onlineVMs: 0,
    stoppedVMs: 0,
    pausedVMs: 0,
    totalNodes: 3,
    cpuUsage: 0,
    memoryUsage: 0,
    diskUsage: 0,
  });
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  useEffect(() => {
    console.log('[Dashboard] Component mounted, user:', user);
    fetchVMs().catch(err => {
      console.error('[Dashboard] fetchVMs error:', err);
      setDashboardError('加载虚拟机数据失败: ' + (err as Error).message);
    });

    // 模拟资源使用数据
    const interval = setInterval(() => {
      setStats((prev) => ({
        ...prev,
        cpuUsage: 50 + Math.random() * 20,
        memoryUsage: 55 + Math.random() * 15,
        diskUsage: 68,
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, [fetchVMs, user]);

  useEffect(() => {
    if (vms.length > 0) {
      setStats((prev) => ({
        ...prev,
        totalVMs: vms.length,
        onlineVMs: vms.filter((vm) => vm.status === 'running').length,
        stoppedVMs: vms.filter((vm) => vm.status === 'stopped').length,
        pausedVMs: vms.filter((vm) => vm.status === 'paused').length,
        cpuUsage: vms.filter((vm) => vm.status === 'running').reduce((acc, vm) => acc + vm.cpu, 0) * 5,
        memoryUsage: vms.filter((vm) => vm.status === 'running').reduce((acc, vm) => acc + vm.memory, 0) * 3,
      }));
    }
  }, [vms]);

  const statCards = [
    {
      title: '总用户数',
      value: stats.totalUsers,
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      trend: '+12%',
    },
    {
      title: '总虚拟机',
      value: stats.totalVMs,
      icon: Server,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      trend: '+8%',
    },
    {
      title: '运行中',
      value: stats.onlineVMs,
      icon: Activity,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      trend: '+15%',
    },
    {
      title: 'PVE节点',
      value: stats.totalNodes,
      icon: Database,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      trend: '0%',
    },
  ];

  const resourceCards = [
    {
      title: 'CPU使用率',
      value: formatPercent(stats.cpuUsage),
      icon: Cpu,
      color: 'bg-blue-500',
      percentage: stats.cpuUsage,
    },
    {
      title: '内存使用率',
      value: formatPercent(stats.memoryUsage),
      icon: Activity,
      color: 'bg-purple-500',
      percentage: stats.memoryUsage,
    },
    {
      title: '磁盘使用率',
      value: formatPercent(stats.diskUsage),
      icon: HardDrive,
      color: 'bg-green-500',
      percentage: stats.diskUsage,
    },
  ];

  const statusCards = [
    {
      title: '运行中',
      value: stats.onlineVMs,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      icon: Activity,
    },
    {
      title: '已停止',
      value: stats.stoppedVMs,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      icon: Power,
    },
    {
      title: '已暂停',
      value: stats.pausedVMs,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      icon: Zap,
    },
  ];

  const recentVMs = vms.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* 调试信息 */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="font-bold text-blue-900 mb-2">调试信息</h3>
        <div className="text-sm text-blue-800 space-y-1">
          <p>User: {JSON.stringify(user)}</p>
          <p>VMs count: {vms.length}</p>
          <p>Loading: {loading ? '是' : '否'}</p>
          <p>Error: {error || '无'}</p>
          <p>Dashboard Error: {dashboardError || '无'}</p>
        </div>
      </div>

      {/* 页面标题 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">仪表盘</h1>
          <p className="text-gray-600 mt-1 text-sm md:text-base">
            欢迎回来，{user?.username}！这是您的系统概览
          </p>
        </div>
        <Link to="/vms/create">
          <Button className="gap-2 w-full sm:w-auto">
            <Plus className="w-4 h-4" />
            创建虚拟机
          </Button>
        </Link>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                      <Icon className={`w-6 h-6 ${stat.color}`} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">{stat.title}</p>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-green-600">
                    <TrendingUp className="w-4 h-4" />
                    <span className="text-sm font-medium">{stat.trend}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 资源使用情况 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              资源使用情况
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {resourceCards.map((resource) => {
              const Icon = resource.icon;
              return (
                <div key={resource.title}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Icon className="w-5 h-5 text-gray-600" />
                      <span className="text-sm font-medium text-gray-700">{resource.title}</span>
                    </div>
                    <span className="text-sm font-bold text-gray-900">{resource.value}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`${resource.color} h-2 rounded-full transition-all duration-300`}
                      style={{ width: `${Math.min(resource.percentage, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* 虚拟机状态分布 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="w-5 h-5" />
              虚拟机状态
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {statusCards.map((status) => {
                const Icon = status.icon;
                return (
                  <div
                    key={status.title}
                    className={`flex items-center justify-between p-3 rounded-lg border ${status.bgColor} ${status.borderColor}`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-5 h-5 ${status.color}`} />
                      <span className="font-medium">{status.title}</span>
                    </div>
                    <span className={`text-2xl font-bold ${status.color}`}>{status.value}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* 快速操作 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-5 h-5" />
              快速操作
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Link to="/vms/create" className="block">
                <Button variant="outline" className="w-full justify-start gap-2">
                  <Plus className="w-4 h-4" />
                  创建虚拟机
                </Button>
              </Link>
              <Link to="/vms" className="block">
                <Button variant="outline" className="w-full justify-start gap-2">
                  <Server className="w-4 h-4" />
                  管理虚拟机
                </Button>
              </Link>
              <Link to="/users" className="block">
                <Button variant="outline" className="w-full justify-start gap-2">
                  <Users className="w-4 h-4" />
                  用户管理
                </Button>
              </Link>
              <Link to="/api-keys" className="block">
                <Button variant="outline" className="w-full justify-start gap-2">
                  <Shield className="w-4 h-4" />
                  API密钥
                </Button>
              </Link>
              <Link to="/audit-logs" className="block">
                <Button variant="outline" className="w-full justify-start gap-2">
                  <Clock className="w-4 h-4" />
                  审计日志
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 最近虚拟机 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              最近虚拟机
            </CardTitle>
            <Link to="/vms">
              <Button variant="ghost" size="sm" className="gap-1">
                查看全部
                <ArrowUpRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {recentVMs.length === 0 ? (
            <div className="text-center py-12">
              <Server className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">暂无虚拟机</h3>
              <p className="text-gray-600 mb-4">创建您的第一个虚拟机</p>
              <Link to="/vms/create">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  创建虚拟机
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentVMs.map((vm) => (
                <Link
                  key={vm.id}
                  to={`/vms/${vm.id}`}
                  className="block"
                >
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center gap-4">
                      <div
                        className={`p-2 rounded-lg ${
                          vm.status === 'running'
                            ? 'bg-green-100 text-green-600'
                            : vm.status === 'stopped'
                            ? 'bg-red-100 text-red-600'
                            : 'bg-yellow-100 text-yellow-600'
                        }`}
                      >
                        {vm.status === 'running' ? (
                          <Activity className="w-5 h-5" />
                        ) : vm.status === 'paused' ? (
                          <Zap className="w-5 h-5" />
                        ) : (
                          <Power className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{vm.name}</p>
                        <p className="text-sm text-gray-600">
                          {vm.os} · {vm.nodeId}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm text-gray-600">
                          {vm.cpu}核 · {vm.memory}GB · {vm.disk}GB
                        </p>
                        {vm.ipAddress && (
                          <p className="text-xs text-gray-500 font-mono">{vm.ipAddress}</p>
                        )}
                      </div>
                      <Button variant="ghost" size="sm">
                        <ArrowUpRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
