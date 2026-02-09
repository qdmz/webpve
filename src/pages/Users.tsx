import { useState, useEffect, useRef } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import {
  Plus,
  Search,
  MoreVertical,
  User,
  Mail,
  Shield,
  Activity,
  Edit,
  Trash2,
  Download,
  Upload,
  Check
} from 'lucide-react';
import { toast } from 'sonner';

interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'user';
  status: 'active' | 'inactive' | 'pending';
  vmQuota: number;
  createdAt: string;
  lastLoginAt?: string;
}

export default function Users() {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'user'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive' | 'pending'>('all');
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch('/api/users')
      .then(res => res.json())
      .then(result => {
        if (result.success) {
          setUsers(result.data);
        } else {
          toast.error('加载用户失败');
        }
      })
      .catch(() => toast.error('加载用户失败'));
  }, []);

  const handleEditUser = (userId: string) => {
    toast.info(`编辑用户: ${userId}`);
    console.log('编辑用户:', userId);
  };

  const handleDeleteUser = (userId: string) => {
    if (confirm('确定要删除此用户吗？')) {
      fetch(`/api/users?id=${userId}`, { method: 'DELETE' })
        .then(res => res.json())
        .then(() => {
          const updatedUsers = users.filter(u => u.id !== userId);
          setUsers(updatedUsers);
          toast.success('用户删除成功');
        })
        .catch(() => toast.error('删除失败'));
    }
  };

  const handleSelectUser = (userId: string) => {
    const newSelected = new Set(selectedUsers);
    if (newSelected.has(userId)) {
      newSelected.delete(userId);
    } else {
      newSelected.add(userId);
    }
    setSelectedUsers(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedUsers.size === filteredUsers.length) {
      setSelectedUsers(new Set());
    } else {
      setSelectedUsers(new Set(filteredUsers.map(u => u.id)));
    }
  };

  const handleBatchDelete = () => {
    if (confirm(`确定要删除选中的 ${selectedUsers.size} 个用户吗？`)) {
      Promise.all(Array.from(selectedUsers).map(id =>
        fetch(`/api/users?id=${id}`, { method: 'DELETE' }).then(res => res.json())
      ))
        .then(() => {
          const updatedUsers = users.filter(u => !selectedUsers.has(u.id));
          setUsers(updatedUsers);
          setSelectedUsers(new Set());
          toast.success(`成功删除 ${selectedUsers.size} 个用户`);
        })
        .catch(() => toast.error('批量删除失败'));
    }
  };

  const handleExportUsers = () => {
    const dataStr = JSON.stringify(users, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `users_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('用户数据导出成功');
  };

  const handleImportUsers = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedUsers = JSON.parse(e.target?.result as string);
        if (Array.isArray(importedUsers)) {
          Promise.all(importedUsers.map(u =>
            fetch('/api/users', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(u)
            }).then(res => res.json())
          ))
            .then(() => {
              toast.success(`成功导入 ${importedUsers.length} 个用户`);
              fetch('/api/users').then(r => r.json()).then(setUsers);
            })
            .catch(() => toast.error('导入失败'));
        }
      } catch {
        toast.error('导入失败：文件格式错误');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-green-600 bg-green-50';
      case 'inactive':
        return 'text-red-600 bg-red-50';
      case 'pending':
        return 'text-yellow-600 bg-yellow-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getRoleBadge = (role: string) => {
    return role === 'admin' ? (
      <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
        <Shield className="w-3 h-3" />
        管理员
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
        <User className="w-3 h-3" />
        用户
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">用户管理</h1>
          <p className="text-gray-600 mt-1">管理系统用户和权限</p>
        </div>
        <div className="flex gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.csv"
            onChange={handleImportUsers}
            className="hidden"
          />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="gap-2">
            <Upload className="w-4 h-4" />
            批量导入
          </Button>
          <Button variant="outline" onClick={handleExportUsers} className="gap-2">
            <Download className="w-4 h-4" />
            批量导出
          </Button>
          <Button className="gap-2" onClick={() => {
            const email = prompt('请输入用户邮箱:');
            if (email) {
              const newUser = {
                email: email,
                password: '123456', // 默认密码
                role: email === 'admin@example.com' ? 'admin' : 'user'
              };
              fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newUser)
              })
              .then(res => res.json())
              .then(data => {
                if (data.success) {
                  toast.success('用户创建成功');
                  fetch('/api/users').then(r => r.json()).then(setUsers);
                } else {
                  toast.error(data.message || '创建失败');
                }
              })
              .catch(() => toast.error('网络错误'));
            }
          }}>
            <Plus className="w-4 h-4" />
            添加用户
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="搜索用户名或邮箱..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={roleFilter === 'all' ? 'default' : 'outline'}
                onClick={() => setRoleFilter('all')}
              >
                全部角色
              </Button>
              <Button
                variant={roleFilter === 'admin' ? 'default' : 'outline'}
                onClick={() => setRoleFilter('admin')}
              >
                管理员
              </Button>
              <Button
                variant={roleFilter === 'user' ? 'default' : 'outline'}
                onClick={() => setRoleFilter('user')}
              >
                用户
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
                variant={statusFilter === 'active' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('active')}
              >
                活跃
              </Button>
              <Button
                variant={statusFilter === 'inactive' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('inactive')}
              >
                停用
              </Button>
              <Button
                variant={statusFilter === 'pending' ? 'default' : 'outline'}
                onClick={() => setStatusFilter('pending')}
              >
                待审核
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {selectedUsers.size > 0 && (
            <div className="bg-blue-50 border-b border-blue-200 p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Check className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-blue-900">
                  已选择 {selectedUsers.size} 个用户
                </span>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setSelectedUsers(new Set())}>
                  取消选择
                </Button>
                <Button variant="destructive" size="sm" onClick={handleBatchDelete}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  批量删除
                </Button>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left p-4 font-medium text-gray-600 w-12">
                    <input
                      type="checkbox"
                      checked={selectedUsers.size === filteredUsers.length && filteredUsers.length > 0}
                      onChange={handleSelectAll}
                      className="w-4 h-4 rounded"
                    />
                  </th>
                  <th className="text-left p-4 font-medium text-gray-600">用户</th>
                  <th className="text-left p-4 font-medium text-gray-600">角色</th>
                  <th className="text-left p-4 font-medium text-gray-600">状态</th>
                  <th className="text-left p-4 font-medium text-gray-600">VM配额</th>
                  <th className="text-left p-4 font-medium text-gray-600">创建时间</th>
                  <th className="text-left p-4 font-medium text-gray-600">最后登录</th>
                  <th className="text-left p-4 font-medium text-gray-600">操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className={`border-b border-gray-100 ${selectedUsers.has(user.id) ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={selectedUsers.has(user.id)}
                        onChange={() => handleSelectUser(user.id)}
                        className="w-4 h-4 rounded"
                      />
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{user.username}</p>
                          <p className="text-sm text-gray-600 flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">{getRoleBadge(user.role)}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}>
                        <Activity className="w-3 h-3" />
                        {user.status === 'active' ? '活跃' : user.status === 'inactive' ? '停用' : '待审核'}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="font-medium">{user.vmQuota}</span>
                    </td>
                    <td className="p-4 text-sm text-gray-600">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-sm text-gray-600">
                      {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString() : '-'}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEditUser(user.id)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => handleDeleteUser(user.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => console.log('更多操作:', user.id)}
                        >
                          <MoreVertical className="w-4 h-4" />
                        </Button>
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