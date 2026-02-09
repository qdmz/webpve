import { Outlet, Link, useLocation } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import {
  LayoutDashboard,
  Server,
  Users,
  Settings,
  Key,
  FileText,
  LogOut,
  Menu,
  X,
  Bell,
  User,
  Power,
  Database,
  Shield
} from 'lucide-react';
import { Button } from './ui/button';
import { Toaster } from 'sonner';
import { cn } from '../lib/utils';

export default function Layout() {
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // 检测是否为移动端
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const menuItems = [
    { icon: LayoutDashboard, label: '仪表盘', path: '/dashboard' },
    { icon: Server, label: '虚拟机', path: '/vms' },
    ...(user?.role === 'admin' ? [
      { icon: Users, label: '用户管理', path: '/users' },
      { icon: Database, label: '节点管理', path: '/nodes' },
    ] : []),
    { icon: Key, label: 'API密钥', path: '/api-keys' },
    ...(user?.role === 'admin' ? [{ icon: FileText, label: '审计日志', path: '/audit-logs' }] : []),
    { icon: Settings, label: '个人设置', path: '/settings' },
    ...(user?.role === 'admin' ? [{ icon: Shield, label: '系统设置', path: '/system-settings' }] : []),
  ];

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  // 点击菜单项后关闭移动端侧边栏
  const handleMenuClick = () => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* 移动端遮罩 */}
      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* 侧边栏 */}
      <aside
        className={cn(
          'bg-white border-r border-gray-200 flex flex-col transition-all duration-300 z-50 fixed md:static h-full',
          'md:translate-x-0',
          sidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full w-64',
          !isMobile && sidebarOpen && 'w-64',
          !isMobile && !sidebarOpen && 'w-16'
        )}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200 shrink-0">
          {(!isMobile || sidebarOpen) && sidebarOpen && (
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
                <Server className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-gray-900 truncate">PVE管理</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="ml-auto shrink-0"
          >
            {isMobile ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </Button>
        </div>

        {/* 导航菜单 */}
        <nav className="flex-1 overflow-y-auto py-4 shrink-0">
          <ul className="space-y-1 px-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <li key={item.path}>
                  <Link to={item.path} onClick={handleMenuClick}>
                    <Button
                      variant={isActive ? 'secondary' : 'ghost'}
                      className={cn(
                        'w-full justify-start gap-3',
                        !sidebarOpen && 'justify-center px-0'
                      )}
                    >
                      <Icon className="w-5 h-5 shrink-0" />
                      {sidebarOpen && <span className="truncate">{item.label}</span>}
                    </Button>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* 用户信息 */}
        {sidebarOpen && (
          <div className="p-4 border-t border-gray-200 shrink-0">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                <User className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user?.username}
                </p>
                <p className="text-xs text-gray-500 truncate">{user?.email}</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start gap-2"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span className="truncate">退出登录</span>
            </Button>
          </div>
        )}
      </aside>

      {/* 主内容区 */}
      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* 顶部栏 */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-6 shrink-0">
          <div className="flex items-center gap-2 md:gap-4 flex-1 min-w-0">
            {/* 移动端菜单按钮 */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSidebarOpen(true)}
              className="md:hidden shrink-0"
            >
              <Menu className="w-5 h-5" />
            </Button>
            
            <div className="relative w-full max-w-sm">
              <input
                type="search"
                placeholder="搜索虚拟机、用户..."
                className="w-full pl-10 pr-4 h-10 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                style={{ display: 'none' }}
              />
            </div>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <Button variant="ghost" size="icon" className="relative shrink-0">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </Button>
          </div>
        </header>

        {/* 页面内容 */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-7xl mx-auto w-full">
            <Outlet />
          </div>
        </div>
      </main>
      <Toaster position="top-center" />
    </div>
  );
}
