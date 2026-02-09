import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { authService } from '../services/authService';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { Server, AlertCircle } from 'lucide-react';

// 调试日志收集
const debugLogs: string[] = [];
function debugLog(msg: string) {
  const timestamp = new Date().toLocaleTimeString();
  debugLogs.push(`${timestamp}: ${msg}`);
  console.log(msg);
}

export default function Login() {
  const navigate = useNavigate();
  const { setAuth, user, isAuthenticated } = useAuthStore();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDebug, setShowDebug] = useState(false);

  useEffect(() => {
    debugLog(`Current state - isAuthenticated: ${isAuthenticated}, user: ${JSON.stringify(user)}`);
  }, [isAuthenticated, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    debugLog('Starting login process...');

    try {
      debugLog(`Login attempt with email: ${formData.email}`);
      const response = await authService.login(formData.email, formData.password);
      debugLog('Login API response received');
      debugLog(`Full response: ${JSON.stringify(response)}`);
      debugLog(`User data: ${JSON.stringify(response.user)}`);
      debugLog(`Token: ${response.token ? response.token.substring(0, 30) + '...' : 'NO TOKEN'}`);

      setAuth(response.user, response.token);
      debugLog('Auth set to store');
      debugLog('Navigating to /dashboard');

      // 验证状态是否设置成功
      setTimeout(() => {
        debugLog(`After setAuth - isAuthenticated: ${isAuthenticated}, user: ${JSON.stringify(user)}`);
      }, 100);

      navigate('/dashboard');
      debugLog('Navigation completed');
    } catch (err: any) {
      debugLog(`Login error: ${err.message}`);
      if (err.response) {
        debugLog(`Error response: ${JSON.stringify(err.response.data)}`);
      } else if (err.request) {
        debugLog(`No response received: ${err.message}`);
      } else {
        debugLog(`Error: ${err.message}`);
      }
      setError(err.response?.data?.message || '登录失败,请检查邮箱和密码');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* 调试面板 */}
        {showDebug && (
          <div className="mb-4 p-4 bg-black text-green-400 font-mono text-xs rounded-lg max-h-96 overflow-y-auto">
            <div className="font-bold text-white mb-2">调试日志:</div>
            {debugLogs.map((log, i) => (
              <div key={i}>{log}</div>
            ))}
          </div>
        )}
        <button onClick={() => setShowDebug(!showDebug)} className="mb-2 text-xs text-gray-500">
          {showDebug ? '隐藏调试' : '显示调试'}
        </button>

        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <Server className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">PVE管理系统</h1>
              <p className="text-sm text-gray-600">虚拟机管理平台</p>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>欢迎回来</CardTitle>
            <CardDescription>登录您的账户以继续</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600">
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <span className="text-sm">{error}</span>
                </div>
              )}
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium text-gray-700">
                  邮箱地址
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium text-gray-700">
                  密码
                </label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                />
                <div className="flex justify-end">
                  <Link to="/forgot-password" className="text-sm text-blue-600 hover:underline">
                    忘记密码？
                  </Link>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-4">
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? '登录中...' : '登录'}
              </Button>
              <p className="text-sm text-center text-gray-600">
                还没有账户?{' '}
                <Link to="/register" className="text-blue-600 hover:underline font-medium">
                  立即注册
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
