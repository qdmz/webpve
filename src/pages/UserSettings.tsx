import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { useAuthStore } from '../store/authStore';
import { User, Bell, Shield, Lock, Key, Save, Eye, EyeOff } from 'lucide-react';

export default function UserSettings() {
  const user = useAuthStore((state) => state.user);
  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications' | 'api'>('profile');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const tabs = [
    { id: 'profile', label: '个人资料', icon: User },
    { id: 'security', label: '安全设置', icon: Shield },
    { id: 'notifications', label: '通知设置', icon: Bell },
    { id: 'api', label: 'API密钥', icon: Key },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* 页面标题 */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">设置</h1>
        <p className="text-gray-600 mt-1">管理您的账户设置和偏好</p>
      </div>

      {/* 标签页 */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* 个人资料 */}
      {activeTab === 'profile' && (
        <Card>
          <CardHeader>
            <CardTitle>个人资料</CardTitle>
            <CardDescription>更新您的个人信息和联系方式</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="w-12 h-12 text-blue-600" />
              </div>
              <div>
                <Button variant="outline" size="sm">
                  上传头像
                </Button>
                <p className="text-sm text-gray-600 mt-2">支持 JPG、PNG 格式，最大 2MB</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">用户名</label>
                <Input defaultValue={user?.username || ''} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">邮箱地址</label>
                <Input type="email" defaultValue={user?.email || ''} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">显示名称</label>
                <Input defaultValue={user?.username || ''} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">手机号码</label>
                <Input placeholder="+86 1XX XXXX XXXX" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">个人简介</label>
              <textarea
                className="w-full min-h-[100px] px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="介绍一下自己..."
              />
            </div>

            <div className="flex justify-end">
              <Button className="gap-2">
                <Save className="w-4 h-4" />
                保存更改
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 安全设置 */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>修改密码</CardTitle>
              <CardDescription>定期更换密码以保护账户安全</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">当前密码</label>
                <div className="relative">
                  <Input
                    type={showCurrentPassword ? 'text' : 'password'}
                    placeholder="输入当前密码"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">新密码</label>
                <div className="relative">
                  <Input
                    type={showNewPassword ? 'text' : 'password'}
                    placeholder="输入新密码"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs text-gray-600">密码至少8位，包含字母和数字</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">确认新密码</label>
                <Input type="password" placeholder="再次输入新密码" />
              </div>
              <div className="flex justify-end">
                <Button className="gap-2">
                  <Lock className="w-4 h-4" />
                  更新密码
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>两步验证</CardTitle>
              <CardDescription>添加额外的安全保护层</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">启用两步验证</p>
                  <p className="text-sm text-gray-600 mt-1">使用身份验证器应用进行二次验证</p>
                </div>
                <Button variant="outline">
                  启用
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 通知设置 */}
      {activeTab === 'notifications' && (
        <Card>
          <CardHeader>
            <CardTitle>通知设置</CardTitle>
            <CardDescription>管理您希望接收的通知类型</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">邮件通知</p>
                  <p className="text-sm text-gray-600 mt-1">通过邮件接收重要通知</p>
                </div>
                <input
                  type="checkbox"
                  className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  defaultChecked
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">虚拟机状态变更</p>
                  <p className="text-sm text-gray-600 mt-1">虚拟机启动/停止时通知</p>
                </div>
                <input
                  type="checkbox"
                  className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  defaultChecked
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">备份完成通知</p>
                  <p className="text-sm text-gray-600 mt-1">虚拟机备份完成后通知</p>
                </div>
                <input
                  type="checkbox"
                  className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  defaultChecked
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">资源使用警告</p>
                  <p className="text-sm text-gray-600 mt-1">资源使用率超过阈值时通知</p>
                </div>
                <input
                  type="checkbox"
                  className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  defaultChecked
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">安全警报</p>
                  <p className="text-sm text-gray-600 mt-1">检测到安全威胁时通知</p>
                </div>
                <input
                  type="checkbox"
                  className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  defaultChecked
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button className="gap-2">
                <Save className="w-4 h-4" />
                保存设置
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* API密钥 */}
      {activeTab === 'api' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>API密钥</CardTitle>
                <CardDescription>管理用于API访问的密钥</CardDescription>
              </div>
              <Button size="sm" className="gap-2">
                <Key className="w-4 h-4" />
                生成新密钥
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12">
              <Key className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">暂无API密钥</h3>
              <p className="text-gray-600 mb-4">生成API密钥以通过API访问系统</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
