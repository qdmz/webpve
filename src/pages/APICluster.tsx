import { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Plus, Key, Copy, Trash2, Calendar, Clock, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function APICluster() {
  const [searchQuery, setSearchQuery] = useState('');
  const [apiKeys, setApiKeys] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 从后端API加载API密钥
    fetch('/api/api-keys')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setApiKeys(data.data);
        } else {
          toast.error('加载API密钥失败');
        }
        setLoading(false);
      })
      .catch(() => {
        toast.error('网络错误，无法加载API密钥');
        setLoading(false);
      });
  }, []);

  // 过滤API密钥
  const filteredKeys = apiKeys.filter((key) =>
    key.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const copyToClipboard = (key: string) => {
    navigator.clipboard.writeText(key);
    // TODO: 显示成功提示
  };

  const maskKey = (key: string) => {
    if (key.length <= 8) return key;
    return key.substring(0, 8) + '...' + key.substring(key.length - 4);
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">API密钥管理</h1>
          <p className="text-gray-600 mt-1">管理用于API访问的密钥和权限</p>
        </div>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          生成新密钥
        </Button>
      </div>

      {/* 搜索 */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Input
              placeholder="搜索API密钥..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* API密钥列表 */}
      <div className="grid grid-cols-1 gap-4">
        {filteredKeys.map((apiKey) => (
          <Card key={apiKey.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Key className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{apiKey.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <code className="bg-gray-100 px-2 py-1 rounded text-sm font-mono">
                          {maskKey(apiKey.key)}
                        </code>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => copyToClipboard(apiKey.key)}
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="w-4 h-4" />
                      <span>创建: {new Date(apiKey.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="w-4 h-4" />
                      <span>
                        最后使用: {new Date(apiKey.lastUsedAt).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      {apiKey.expiresAt ? (
                        <span>
                          到期: {new Date(apiKey.expiresAt).toLocaleDateString()}
                        </span>
                      ) : (
                        <span className="text-green-600">永久有效</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">权限:</p>
                    <div className="flex flex-wrap gap-2">
                      {apiKey.permissions.map((permission) => (
                        <span
                          key={permission}
                          className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium capitalize"
                        >
                          {permission}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 ml-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => console.log('编辑 API 密钥:', apiKey.id)}
                  >
                    编辑
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-red-600 hover:text-red-700"
                    onClick={() => console.log('删除 API 密钥:', apiKey.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 使用统计 */}
      <Card>
        <CardHeader>
          <CardTitle>API使用统计</CardTitle>
          <CardDescription>本月API调用统计</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">总调用次数</p>
                  <p className="text-2xl font-bold text-gray-900">12,345</p>
                </div>
                <CheckCircle className="w-8 h-8 text-blue-600" />
              </div>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">成功</p>
                  <p className="text-2xl font-bold text-green-600">11,890</p>
                </div>
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </div>
            <div className="p-4 bg-red-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">失败</p>
                  <p className="text-2xl font-bold text-red-600">455</p>
                </div>
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">平均响应时间</p>
                  <p className="text-2xl font-bold text-gray-900">120ms</p>
                </div>
                <Clock className="w-8 h-8 text-purple-600" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* API文档链接 */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">API文档</h3>
              <p className="text-sm text-gray-600 mt-1">
                查看完整的API文档和示例代码
              </p>
            </div>
            <Button variant="outline">
              查看文档
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
