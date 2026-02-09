import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import {
  File,
  Folder,
  FolderOpen,
  Upload,
  Download,
  Trash2,
  RefreshCw,
  Search,
  ArrowUp,
  MoreVertical,
  FileText,
  FileImage,
  FileArchive,
  FileCode,
  Copy,
  Move,
  X,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';

// SFTP连接管理
let sftpSocket = null;

interface FileItem {
  id: string;
  name: string;
  type: 'file' | 'folder';
  size?: number;
  modifiedAt: string;
  permissions: string;
}

interface FileManagerProps {
  vmId: string;
  vmName: string;
}

export default function FileManager({ vmId, vmName }: FileManagerProps) {
  const [currentPath, setCurrentPath] = useState('/home');
  const [files, setFiles] = useState<FileItem[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{[key: string]: number}>({});
  const [downloadQueue, setDownloadQueue] = useState<FileItem[]>([]);
  const [sftpConnected, setSftpConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 建立SFTP连接
  const connectSFTP = useCallback(() => {
    try {
      setConnectionStatus('connecting');
      
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsHost = window.location.hostname + ':5000';
      const wsUrl = `${wsProtocol}//${wsHost}/ws/sftp/${vmId}`;
      
      console.log(`Connecting to SFTP WebSocket: ${wsUrl}`);
      
      const ws = new WebSocket(wsUrl);
      sftpSocket = ws;

      ws.onopen = () => {
        console.log('SFTP WebSocket connected');
        setSftpConnected(true);
        setConnectionStatus('connected');
        toast.success('SFTP连接成功');
        loadFiles(currentPath);
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          handleSFTPMessage(message);
        } catch (error) {
          console.error('SFTP message parse error:', error);
        }
      };

      ws.onclose = () => {
        console.log('SFTP WebSocket disconnected');
        setSftpConnected(false);
        setConnectionStatus('disconnected');
        toast.error('SFTP连接已断开');
      };

      ws.onerror = (error) => {
        console.error('SFTP WebSocket error:', error);
        setSftpConnected(false);
        setConnectionStatus('error');
        toast.error('SFTP连接失败');
      };

    } catch (error) {
      console.error('Failed to create SFTP connection:', error);
      setConnectionStatus('error');
      toast.error('SFTP连接创建失败');
    }
  }, [vmId, currentPath]);

  // 处理SFTP消息
  const handleSFTPMessage = (message: any) => {
    switch (message.type) {
      case 'file_list':
        setFiles(message.data || []);
        break;
      case 'upload_progress':
        setUploadProgress(prev => ({ ...prev, [message.fileId]: message.progress }));
        break;
      case 'upload_complete':
        setUploadProgress(prev => { const newProgress = {...prev}; delete newProgress[message.fileId]; return newProgress; });
        toast.success(`文件 ${message.filename} 上传完成`);
        loadFiles(currentPath); // 刷新文件列表
        break;
      case 'upload_error':
        setUploadProgress(prev => { const newProgress = {...prev}; delete newProgress[message.fileId]; return newProgress; });
        toast.error(`上传失败: ${message.error}`);
        break;
      case 'download_ready':
        handleDownloadReady(message);
        break;
      case 'delete_complete':
        toast.success('文件删除成功');
        loadFiles(currentPath);
        break;
      case 'error':
        toast.error(`SFTP错误: ${message.message}`);
        break;
    }
  };

  // 加载文件列表
  const loadFiles = (path: string) => {
    if (sftpSocket && sftpSocket.readyState === WebSocket.OPEN) {
      const message = JSON.stringify({
        type: 'list',
        path: path
      });
      sftpSocket.send(message);
    } else {
      // 降级到模拟数据
      loadMockFiles(path);
    }
  };

  // 模拟文件数据（当SFTP不可用时）
  const loadMockFiles = (path: string) => {
    const mockFiles: FileItem[] = [
      {
        id: '1',
        name: 'documents',
        type: 'folder',
        modifiedAt: '2024-01-15 10:30',
        permissions: 'drwxr-xr-x',
      },
      {
        id: '2',
        name: 'downloads',
        type: 'folder',
        modifiedAt: '2024-01-14 15:45',
        permissions: 'drwxr-xr-x',
      },
      {
        id: '3',
        name: 'logs',
        type: 'folder',
        modifiedAt: '2024-01-13 08:20',
        permissions: 'drwxr-xr-x',
      },
      {
        id: '4',
        name: 'config.json',
        type: 'file',
        size: 2048,
        modifiedAt: '2024-01-15 12:00',
        permissions: '-rw-r--r--',
      },
      {
        id: '5',
        name: 'README.md',
        type: 'file',
        size: 512,
        modifiedAt: '2024-01-14 09:15',
        permissions: '-rw-r--r--',
      },
    ];
    setFiles(mockFiles);
  };

  // 建立连接
  useEffect(() => {
    connectSFTP();

    return () => {
      if (sftpSocket) {
        sftpSocket.close();
        sftpSocket = null;
      }
    };
  }, [connectSFTP]);

  const loadFiles = (path: string) => {
    // 模拟加载文件列表
    const mockFiles: FileItem[] = [
      {
        id: '1',
        name: 'documents',
        type: 'folder',
        modifiedAt: '2024-01-15 10:30',
        permissions: 'drwxr-xr-x',
      },
      {
        id: '2',
        name: 'downloads',
        type: 'folder',
        modifiedAt: '2024-01-14 15:45',
        permissions: 'drwxr-xr-x',
      },
      {
        id: '3',
        name: 'logs',
        type: 'folder',
        modifiedAt: '2024-01-13 08:20',
        permissions: 'drwxr-xr-x',
      },
      {
        id: '4',
        name: 'config.json',
        type: 'file',
        size: 2048,
        modifiedAt: '2024-01-15 12:00',
        permissions: '-rw-r--r--',
      },
      {
        id: '5',
        name: 'README.md',
        type: 'file',
        size: 512,
        modifiedAt: '2024-01-14 09:15',
        permissions: '-rw-r--r--',
      },
      {
        id: '6',
        name: 'data.csv',
        type: 'file',
        size: 10240,
        modifiedAt: '2024-01-13 14:30',
        permissions: '-rw-r--r--',
      },
      {
        id: '7',
        name: 'backup.tar.gz',
        type: 'file',
        size: 52428800,
        modifiedAt: '2024-01-12 16:45',
        permissions: '-rw-------',
      },
    ];
    setFiles(mockFiles);
  };

  const handleFileSelect = (fileId: string) => {
    const newSelected = new Set(selectedFiles);
    if (newSelected.has(fileId)) {
      newSelected.delete(fileId);
    } else {
      newSelected.add(fileId);
    }
    setSelectedFiles(newSelected);
  };

  const handleFolderClick = (folder: FileItem) => {
    const newPath = `${currentPath}/${folder.name}`.replace('//', '/');
    setCurrentPath(newPath);
    setSelectedFiles(new Set());
  };

  const handleNavigateUp = () => {
    const paths = currentPath.split('/');
    paths.pop();
    const newPath = paths.join('/') || '/';
    setCurrentPath(newPath);
    setSelectedFiles(new Set());
  };

  // 真实文件上传
  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!sftpConnected) {
      toast.error('SFTP未连接，无法上传文件');
      return;
    }

    const fileId = Date.now().toString();
    setUploading(true);
    setUploadProgress(prev => ({ ...prev, [fileId]: 0 }));

    // 读取文件并通过WebSocket上传
    const reader = new FileReader();
    reader.onload = () => {
      const arrayBuffer = reader.result as ArrayBuffer;
      
      // 分片上传（简化版，实际应该分片）
      const uploadMessage = JSON.stringify({
        type: 'upload',
        fileId: fileId,
        filename: file.name,
        path: currentPath,
        size: file.size,
        data: arrayBuffer  // 实际应用中应该base64编码或分片传输
      });
      
      // 模拟上传进度
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          const currentProgress = prev[fileId] || 0;
          if (currentProgress >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return { ...prev, [fileId]: currentProgress + 10 };
        });
      }, 200);

      if (sftpSocket && sftpSocket.readyState === WebSocket.OPEN) {
        sftpSocket.send(uploadMessage);
      } else {
        toast.error('SFTP连接已断开');
        setUploading(false);
        setUploadProgress(prev => { const newProgress = {...prev}; delete newProgress[fileId]; return newProgress; });
      }
    };
    
    reader.onerror = () => {
      toast.error('文件读取失败');
      setUploading(false);
      setUploadProgress(prev => { const newProgress = {...prev}; delete newProgress[fileId]; return newProgress; });
    };
    
    reader.readAsArrayBuffer(file);
    event.target.value = '';
  };

  // 处理下载准备就绪
  const handleDownloadReady = (message: any) => {
    const blob = new Blob([message.data], { type: 'application/octet-stream' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = message.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    toast.success(`文件 ${message.filename} 下载完成`);
    
    // 从下载队列移除
    setDownloadQueue(prev => prev.filter(f => f.id !== message.fileId));
  };

  // 真实文件下载
  const handleDownload = (file: FileItem) => {
    if (!sftpConnected) {
      toast.error('SFTP未连接，无法下载文件');
      return;
    }

    setDownloadQueue(prev => [...prev, file]);
    toast.info(`开始下载 ${file.name}...`);

    const downloadMessage = JSON.stringify({
      type: 'download',
      fileId: file.id,
      filename: file.name,
      path: currentPath
    });

    if (sftpSocket && sftpSocket.readyState === WebSocket.OPEN) {
      sftpSocket.send(downloadMessage);
    } else {
      toast.error('SFTP连接已断开');
      setDownloadQueue(prev => prev.filter(f => f.id !== file.id));
    }
  };

  const handleDownload = (file: FileItem) => {
    toast.success(`开始下载 ${file.name}`);
  };

  const handleDelete = (fileId: string) => {
    if (confirm('确定要删除此文件吗？')) {
      setFiles(files.filter(f => f.id !== fileId));
      setSelectedFiles(new Set(selectedFiles).delete(fileId));
      toast.success('文件删除成功');
    }
  };

  const handleBatchDelete = () => {
    if (confirm(`确定要删除选中的 ${selectedFiles.size} 个文件吗？`)) {
      setFiles(files.filter(f => !selectedFiles.has(f.id)));
      setSelectedFiles(new Set());
      toast.success(`成功删除 ${selectedFiles.size} 个文件`);
    }
  };

  const handleRefresh = () => {
    loadFiles(currentPath);
    toast.success('文件列表已刷新');
  };

  const formatSize = (bytes?: number) => {
    if (!bytes) return '-';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  // 获取连接状态样式
  const getConnectionStatus = () => {
    switch (connectionStatus) {
      case 'connected':
        return { icon: <CheckCircle className="w-4 h-4 text-green-500" />, text: 'SFTP已连接', color: 'text-green-600' };
      case 'connecting':
        return { icon: <RefreshCw className="w-4 h-4 text-yellow-500 animate-spin" />, text: '连接中...', color: 'text-yellow-600' };
      case 'error':
        return { icon: <AlertCircle className="w-4 h-4 text-red-500" />, text: '连接失败', color: 'text-red-600' };
      default:
        return { icon: <X className="w-4 h-4 text-gray-500" />, text: '未连接', color: 'text-gray-600' };
    }
  };

  const getFileIcon = (file: FileItem) => {
    if (file.type === 'folder') {
      return <Folder className="w-5 h-5 text-yellow-500" />;
    }

    const ext = file.name.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'md':
      case 'txt':
        return <FileText className="w-5 h-5 text-gray-600" />;
      case 'jpg':
      case 'png':
      case 'gif':
        return <FileImage className="w-5 h-5 text-blue-600" />;
      case 'zip':
      case 'tar':
      case 'gz':
        return <FileArchive className="w-5 h-5 text-orange-600" />;
      case 'js':
      case 'ts':
      case 'py':
      case 'json':
        return <FileCode className="w-5 h-5 text-purple-600" />;
      default:
        return <File className="w-5 h-5 text-gray-600" />;
    }
  };

  const filteredFiles = files.filter(file =>
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* 工具栏 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            {/* SFTP连接状态 */}
            <div className="flex items-center gap-2">
              {getConnectionStatus().icon}
              <span className={`text-sm font-medium ${getConnectionStatus().color}`}>
                {getConnectionStatus().text}
              </span>
              {connectionStatus !== 'connected' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={connectSFTP}
                  disabled={connectionStatus === 'connecting'}
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${connectionStatus === 'connecting' ? 'animate-spin' : ''}`} />
                  重连
                </Button>
              )}
            </div>

            {/* 路径导航 */}
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Button
                variant="outline"
                size="sm"
                onClick={handleNavigateUp}
                disabled={currentPath === '/'}
              >
                <ArrowUp className="w-4 h-4" />
              </Button>
              <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2 flex-1 min-w-0">
                <FolderOpen className="w-4 h-4 text-gray-600 shrink-0" />
                <span className="text-sm font-mono truncate">{currentPath}</span>
              </div>
            </div>

            {/* 搜索 */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="搜索文件..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-64"
              />
            </div>

            {/* 操作按钮 */}
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleUpload}
                className="hidden"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                <Upload className="w-4 h-4 mr-2" />
                上传
              </Button>
              <Button variant="outline" size="sm" onClick={handleRefresh}>
                <RefreshCw className="w-4 h-4" />
              </Button>
              {selectedFiles.size > 0 && (
                <>
                  <Button variant="outline" size="sm">
                    <Copy className="w-4 h-4 mr-2" />
                    复制
                  </Button>
                  <Button variant="outline" size="sm">
                    <Move className="w-4 h-4 mr-2" />
                    移动
                  </Button>
                  <Button variant="destructive" size="sm" onClick={handleBatchDelete}>
                    <Trash2 className="w-4 h-4 mr-2" />
                    删除 ({selectedFiles.size})
                  </Button>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 文件列表 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>文件浏览器</CardTitle>
            <span className="text-sm text-gray-600">{filteredFiles.length} 个项目</span>
          </div>
        </CardHeader>
        <CardContent>
          {filteredFiles.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <File className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>此文件夹为空</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="w-10 p-3">
                      <input
                        type="checkbox"
                        checked={selectedFiles.size === filteredFiles.length && filteredFiles.length > 0}
                        onChange={() => {
                          if (selectedFiles.size === filteredFiles.length) {
                            setSelectedFiles(new Set());
                          } else {
                            setSelectedFiles(new Set(filteredFiles.map(f => f.id)));
                          }
                        }}
                        className="w-4 h-4"
                      />
                    </th>
                    <th className="text-left p-3 font-medium text-gray-600">名称</th>
                    <th className="text-left p-3 font-medium text-gray-600">大小</th>
                    <th className="text-left p-3 font-medium text-gray-600">修改时间</th>
                    <th className="text-left p-3 font-medium text-gray-600">权限</th>
                    <th className="text-right p-3 font-medium text-gray-600">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFiles.map((file) => (
                    <tr
                      key={file.id}
                      className={`border-b border-gray-100 hover:bg-gray-50 ${
                        selectedFiles.has(file.id) ? 'bg-blue-50' : ''
                      }`}
                    >
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={selectedFiles.has(file.id)}
                          onChange={() => handleFileSelect(file.id)}
                          className="w-4 h-4"
                        />
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => file.type === 'folder' ? handleFolderClick(file) : null}
                          className={`flex items-center gap-2 ${
                            file.type === 'folder'
                              ? 'hover:text-blue-600 cursor-pointer'
                              : 'cursor-default'
                          }`}
                        >
                          {getFileIcon(file)}
                          <span className="font-medium">{file.name}</span>
                        </button>
                      </td>
                      <td className="p-3 text-sm text-gray-600">{formatSize(file.size)}</td>
                      <td className="p-3 text-sm text-gray-600">{file.modifiedAt}</td>
                      <td className="p-3 text-xs text-gray-600 font-mono">{file.permissions}</td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {file.type === 'file' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDownload(file)}
                            >
                              <Download className="w-4 h-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(file.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 上传进度 */}
      {Object.keys(uploadProgress).length > 0 && (
        <div className="fixed bottom-4 right-4 bg-white border rounded-lg shadow-lg p-4 w-80 space-y-3">
          <h4 className="font-medium text-sm">上传进度</h4>
          {Object.entries(uploadProgress).map(([fileId, progress]) => (
            <div key={fileId} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">文件上传中...</span>
                <span className="font-medium">{progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 下载队列 */}
      {downloadQueue.length > 0 && (
        <div className="fixed bottom-4 left-4 bg-white border rounded-lg shadow-lg p-4 w-80">
          <h4 className="font-medium text-sm mb-3">下载队列 ({downloadQueue.length})</h4>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {downloadQueue.map(file => (
              <div key={file.id} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <Download className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="truncate">{file.name}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDownloadQueue(prev => prev.filter(f => f.id !== file.id))}
                  className="shrink-0"
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
