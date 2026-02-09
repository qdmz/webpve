import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import VMList from './pages/VMList';
import VMDetails from './pages/VMDetails';
import VMCreate from './pages/VMCreate';
import Users from './pages/Users';
import UserSettings from './pages/UserSettings';
import SystemSettings from './pages/SystemSettings';
import APICluster from './pages/APICluster';
import AuditLogs from './pages/AuditLogs';
import Firewall from './pages/Firewall';
import PortForwarding from './pages/PortForwarding';
import Nodes from './pages/Nodes';

// 受保护的路由组件
import { useAuthStore } from './store/authStore';
import { useState, useEffect } from 'react';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const [checked, setChecked] = useState(false);

  console.log('🔒 ProtectedRoute render, isAuthenticated:', isAuthenticated, 'user:', user, 'checked:', checked);

  useEffect(() => {
    // 确保 Zustand 状态恢复后再判断
    const timer = setTimeout(() => {
      console.log('🔒 ProtectedRoute: 设置checked=true');
      setChecked(true);
    }, 100); // 简短延迟确保状态恢复
    
    return () => clearTimeout(timer);
  }, []);

  if (!checked) {
    console.log('🔒 ProtectedRoute: 状态未恢复，不渲染');
    // 状态未恢复完成，显示加载指示器
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    console.log('🔒 ProtectedRoute: 未认证，重定向到登录页');
    return <Navigate to="/login" replace />;
  }

  console.log('🔒 ProtectedRoute: 已认证，渲染子组件');
  return <>{children}</>;
}

// 管理员路由组件

function AdminRoute({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((state) => state.user);
  // 不区分大小写检查用户角色
  const isAdmin = user?.role?.toLowerCase() === 'admin';

  console.log('AdminRoute check - user:', user, 'role:', user?.role, 'isAdmin:', isAdmin);

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      {/* 公开路由 */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* 受保护的路由 */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="vms" element={<VMList />} />
        <Route path="vms/create" element={<VMCreate />} />
        <Route path="vms/:id" element={<VMDetails />} />
        <Route path="vms/:id/firewall" element={<Firewall />} />
        <Route path="vms/:id/port-forwarding" element={<PortForwarding />} />
        <Route path="users" element={<AdminRoute><Users /></AdminRoute>} />
        <Route path="nodes" element={<AdminRoute><Nodes /></AdminRoute>} />
        <Route path="settings" element={<UserSettings />} />
        <Route path="system-settings" element={<AdminRoute><SystemSettings /></AdminRoute>} />
        <Route path="api-keys" element={<APICluster />} />
        <Route path="audit-logs" element={<AdminRoute><AuditLogs /></AdminRoute>} />
      </Route>

      {/* 404 页面 - 重定向到登录页 */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
