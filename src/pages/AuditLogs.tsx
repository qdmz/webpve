import { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import { Search, Filter, FileText, CheckCircle, XCircle, Clock, User, Download } from 'lucide-react';
import { toast } from 'sonner';

interface AuditLog {
  id: string;
  userId: string;
  username: string;
  action: 'create' | 'update' | 'delete' | 'login';
  target: string;
  details: string;
  status: 'success' | 'failed';
  ipAddress: string;
  userAgent: string;
  createdAt: string;
}

export default function AuditLogs() {
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState<'all' | 'create' | 'update' | 'delete' | 'login'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'success' | 'failed'>('all');
  const [logs, setLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    // 从后端API加载审计日志
    fetch('/api/audit-logs')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setLogs(data.data);
        } else {
          toast.error('加载审计日志失败');
        }
      })
      .catch(() => {
        toast.error('网络错误，无法加载审计日志');
      });
  }, []);

  const handleExportLogs = () => {
    const csvContent = [
      ['用户', '操作', '目标', '详情', 'IP地址', '时间'].join(','),
      ...logs.map(log => [
        log.username,
        log.action,
        log.target,
        log.details,
        log.ipAddress,
        new Date(log.createdAt).toLocaleString()
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('审计日志导出成功');
  };

  // 过滤日志
  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.target.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesAction = actionFilter === 'all' || log.action === actionFilter;
    const matchesStatus = statusFilter === 'all' || log.status === statusFilter;
    return matchesSearch && matchesAction && matchesStatus;
  });

  const getActionBadge = (action: string) => {
    const badges: Record<string, { color: string; label: string }> = {
      create: { color: 'bg-green-100 text-green-700', label: '创建' },
      update: { color: 'bg-blue-100 text-blue-700', label: '更新' },
      delete: { color: 'bg-red-100 text-red-700', label: '删除' },
      login: { color: 'bg-purple-100 text-purple-700', label: '登录' },
    };
    const badge = badges[action] || { color: 'bg-gray-100 text-gray-700', label: action };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${badge.color}`}>
        {badge.label}
      </span>
    );
  };

  const getStatusIcon = (status: string) => {
    return status === 'success' ? (
      <CheckCircle className="w-5 h-5 text-green-600" />
    ) : (
      <XCircle className="w-5 h-5 text-red-600" />
    );
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">审计日志</h1>
          <p className="text-gray-600 mt-1">查看系统操作记录和安全审计</p>
        </div>
        <Button variant="outline" className="gap-2" onClick={handleExportLogs}>
          <Download className="w-4 h-4" />
          导出日志
        </Button>
      </div>

      {/* 搜索和筛选 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="搜索用户、操作类型或目标..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={actionFilter === 'all' ? 'default' : 'outline'}
                onClick={() => setActionFilter('all')}
              >
                全部操作
              </Button>
              <Button
                variant={actionFilter === 'create' ? 'default' : 'outline'}
                onClick={() => setActionFilter('create')}
              >
                创建
              </Button>
              <Button
                variant={actionFilter === 'update' ? 'default' : 'outline'}
                onClick={() => setActionFilter('update')}
              >
                更新
              </Button>
              <Button
                variant={actionFilter === 'delete' ? 'default' : 'outline'}
                onClick={() => setActionFilter('delete')}
              >
                删除
              </Button>
              <Button
                variant={actionFilter === 'login' ? 'default' : 'outline'}
                onClick={() => setActionFilter('login')}
              >
                登录
              </Button>
            </div>
            <div className="flex gap-2">
              <Button
                variant={statusFilter === 'all' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('all')}
              >
                全部状态
              </Button>
              <Button
                variant={statusFilter === 'success' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('success')}
              >
                成功
              </Button>
              <Button
                variant={statusFilter === 'failed' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('failed')}
              >
                失败
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 日志列表 */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left p-4 font-medium text-gray-600">状态</th>
                  <th className="text-left p-4 font-medium text-gray-600">用户</th>
                  <th className="text-left p-4 font-medium text-gray-600">操作</th>
                  <th className="text-left p-4 font-medium text-gray-600">目标</th>
                  <th className="text-left p-4 font-medium text-gray-600">详情</th>
                  <th className="text-left p-4 font-medium text-gray-600">IP地址</th>
                  <th className="text-left p-4 font-medium text-gray-600">时间</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="p-4">
                      {getStatusIcon(log.status)}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-blue-600" />
                        </div>
                        <span className="font-medium">{log.username}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      {getActionBadge(log.action)}
                    </td>
                    <td className="p-4">
                      <span className="text-sm">{log.target}</span>
                    </td>
                    <td className="p-4">
                      <span className="text-sm text-gray-600">{log.details}</span>
                    </td>
                    <td className="p-4">
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded font-mono">
                        {log.ipAddress}
                      </code>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>{new Date(log.createdAt).toLocaleString()}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
