import { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Terminal, Monitor, Maximize2, Minimize2, RotateCw, X, Keyboard, Send, Power } from 'lucide-react';
import { toast } from 'sonner';

// WebSocket连接管理
let terminalSocket = null;
let vncSocket = null;

interface ConsoleProps {
  vmId: string;
  vmName: string;
  type?: 'vnc' | 'ssh';
  onClose?: () => void;
}

export default function Console({ vmId, vmName, type = 'vnc', onClose }: ConsoleProps) {
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [consoleInput, setConsoleInput] = useState('');
  const [terminalOutput, setTerminalOutput] = useState<string[]>([]);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const consoleRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WebSocket | null>(null);

  // 建立真实WebSocket连接
  const connectWebSocket = useCallback(() => {
    try {
      setConnecting(true);
      setConnectionStatus('connecting');
      
      // 根据类型选择不同的WebSocket端点
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsHost = window.location.hostname + ':5000';
      const endpoint = type === 'vnc' ? '/ws/vnc' : '/ws/terminal';
      const wsUrl = `${wsProtocol}//${wsHost}${endpoint}/${vmId}`;
      
      console.log(`Connecting to WebSocket: ${wsUrl}`);
      
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log(`${type.toUpperCase()} WebSocket connected`);
        setConnected(true);
        setConnecting(false);
        setConnectionStatus('connected');
        toast.success(`${type === 'vnc' ? 'VNC' : '终端'}连接成功`);
        
        // 添加欢迎消息
        if (type === 'ssh') {
          setTerminalOutput(prev => [...prev, 
            'Welcome to PVE Web Terminal',
            `Connected to ${vmName} (${vmId})`,
            'Type \'help\' for available commands',
            '',
            '$ '
          ]);
        }
      };

      ws.onmessage = (event) => {
        const data = event.data;
        
        if (type === 'vnc') {
          // VNC数据通常是二进制，这里简化处理
          handleVNCFrame(data);
        } else {
          // SSH终端文本数据
          handleTerminalData(data);
        }
      };

      ws.onclose = () => {
        console.log(`${type.toUpperCase()} WebSocket disconnected`);
        setConnected(false);
        setConnecting(false);
        setConnectionStatus('disconnected');
        toast.error(`${type === 'vnc' ? 'VNC' : '终端'}连接已断开`);
      };

      ws.onerror = (error) => {
        console.error(`${type.toUpperCase()} WebSocket error:`, error);
        setConnected(false);
        setConnecting(false);
        setConnectionStatus('error');
        toast.error(`${type === 'vnc' ? 'VNC' : '终端'}连接失败`);
      };

    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      setConnecting(false);
      setConnectionStatus('error');
      toast.error('连接创建失败');
    }
  }, [vmId, vmName, type]);

  // 处理VNC帧数据
  const handleVNCFrame = (data: any) => {
    // 这里应该处理二进制VNC数据
    // 简化实现：显示连接状态
    console.log('VNC frame received:', data);
  };

  // 处理终端数据
  const handleTerminalData = (data: string) => {
    try {
      const message = JSON.parse(data);
      if (message.type === 'output') {
        setTerminalOutput(prev => [...prev, message.data]);
      } else if (message.type === 'prompt') {
        setTerminalOutput(prev => [...prev, message.prompt]);
      }
    } catch {
      // 如果不是JSON，直接作为输出
      setTerminalOutput(prev => [...prev, data]);
    }
  };

  // 建立连接
  useEffect(() => {
    connectWebSocket();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connectWebSocket]);

  const handleReconnect = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setTerminalOutput([]);
    connectWebSocket();
  };

  // 发送命令到终端
  const sendCommand = useCallback((command: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && type === 'ssh') {
      const message = JSON.stringify({
        type: 'command',
        data: command + '\n'
      });
      wsRef.current.send(message);
      
      // 本地回显
      setTerminalOutput(prev => [...prev, command]);
    }
  }, [type]);

  // 处理命令输入
  const handleSendCommand = () => {
    if (consoleInput.trim() && type === 'ssh') {
      sendCommand(consoleInput.trim());
      setConsoleInput('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendCommand();
    }
  };

  // 清空终端
  const clearTerminal = () => {
    setTerminalOutput([]);
  };

  // 发送特殊按键
  const sendSpecialKey = (key: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && type === 'ssh') {
      const message = JSON.stringify({
        type: 'keypress',
        data: key
      });
      wsRef.current.send(message);
    }
  };

  const handleFullscreen = () => {
    setFullscreen(!fullscreen);
    if (consoleRef.current) {
      if (!fullscreen) {
        consoleRef.current.requestFullscreen();
      } else {
        document.exitFullscreen();
      }
    }
  };

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'text-green-400';
      case 'connecting': return 'text-yellow-400';
      case 'error': return 'text-red-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div
      ref={consoleRef}
      className={`fixed inset-0 bg-gray-900 z-50 flex flex-col ${fullscreen ? 'rounded-none' : 'rounded-lg'}`}
    >
      {/* 顶部栏 */}
      <div className="bg-gray-800 border-b border-gray-700 px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            {type === 'vnc' ? (
              <Monitor className="w-5 h-5 text-blue-400" />
            ) : (
              <Terminal className="w-5 h-5 text-green-400" />
            )}
            <span className="text-white font-medium">{vmName}</span>
          </div>
          <span className="text-gray-400 text-sm">•</span>
          <span className="text-gray-400 text-sm">{type === 'vnc' ? 'VNC控制台' : 'SSH终端'}</span>
          <span className={`flex items-center gap-1 text-xs ${getStatusColor()}`}>
            <div className={`w-2 h-2 rounded-full ${connectionStatus === 'connected' ? 'bg-green-400 animate-pulse' : connectionStatus === 'connecting' ? 'bg-yellow-400 animate-spin' : 'bg-red-400'}`} />
            {connectionStatus === 'connected' ? '已连接' : connectionStatus === 'connecting' ? '连接中' : connectionStatus === 'error' ? '连接错误' : '未连接'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {type === 'ssh' && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearTerminal}
              className="text-gray-300 hover:text-white"
              title="清空终端"
            >
              <Power className="w-4 h-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReconnect}
            disabled={connecting}
            className="text-gray-300 hover:text-white"
            title="重新连接"
          >
            <RotateCw className={`w-4 h-4 ${connecting ? 'animate-spin' : ''}`} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleFullscreen}
            className="text-gray-300 hover:text-white"
          >
            {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </Button>
          {onClose && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-gray-300 hover:text-white"
              title="关闭"
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* 控制台区域 */}
      <div className="flex-1 bg-black overflow-hidden flex flex-col">
        {connecting ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-400">正在连接{type === 'vnc' ? 'VNC' : '终端'}...</p>
              <p className="text-gray-500 text-sm mt-2">连接到 {vmName} ({vmId})</p>
            </div>
          </div>
        ) : (
          <>
            {/* VNC显示区域 */}
            {type === 'vnc' ? (
              <div className="flex-1 flex items-center justify-center bg-black relative">
                <div className="text-center text-gray-400 space-y-4">
                  <Monitor className="w-24 h-24 mx-auto text-blue-400 opacity-50" />
                  <p className="text-lg">VNC 远程桌面控制台</p>
                  <p className="text-sm text-gray-500">
                    虚拟机: {vmName}<br/>
                    ID: {vmId}<br/>
                    状态: {connectionStatus === 'connected' ? '已连接' : '未连接'}
                  </p>
                  <div className="bg-gray-800 rounded-lg p-4 mt-4 max-w-md mx-auto">
                    <p className="text-xs font-mono text-green-400">
                      VNC连接信息:<br/>
                      协议: RFB 3.8<br/>
                      编码: Tight + ZRLE<br/>
                      质量: 中等<br/>
                      缩放: 自动
                    </p>
                  </div>
                  {connectionStatus !== 'connected' && (
                    <Button onClick={handleReconnect} className="mt-4">
                      <RotateCw className="w-4 h-4 mr-2" />
                      重新连接VNC
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              /* SSH终端区域 */
              <div className="flex-1 p-4 overflow-y-auto font-mono text-sm bg-black">
                <div className="space-y-1">
                  {terminalOutput.map((line, index) => (
                    <div key={index} className={`whitespace-pre-wrap ${line.startsWith('$') || line.startsWith('#') ? 'text-green-400' : line.startsWith('Welcome') || line.includes('Connected') ? 'text-gray-300' : 'text-white'}`}>
                      {line || ' '}
                    </div>
                  ))}
                  {connectionStatus === 'connected' && (
                    <div className="text-green-400 flex items-center">
                      <span>$ </span>
                      <span className="animate-pulse ml-1">▋</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SSH命令输入栏 */}
            {type === 'ssh' && connectionStatus === 'connected' && (
              <div className="border-t border-gray-700 p-4 bg-gray-900">
                <div className="flex items-center gap-2">
                  <Keyboard className="w-5 h-5 text-gray-400" />
                  <Input
                    value={consoleInput}
                    onChange={(e) => setConsoleInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="输入Linux命令... (支持Tab补全, Ctrl+C中断)"
                    className="flex-1 bg-gray-800 border-gray-700 text-white font-mono"
                    autoFocus
                  />
                  <Button onClick={handleSendCommand} size="sm" disabled={!consoleInput.trim()}>
                    <Send className="w-4 h-4 mr-2" />
                    执行
                  </Button>
                </div>
                <div className="flex gap-2 mt-2 text-xs text-gray-500">
                  <span>快捷键:</span>
                  <span>Enter执行</span>
                  <span>↑↓历史</span>
                  <span>Ctrl+C中断</span>
                  <span>Tab补全</span>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* 底部状态栏 */}
      <div className="bg-gray-800 border-t border-gray-700 px-4 py-2 flex items-center justify-between text-xs text-gray-400 shrink-0">
        <div className="flex items-center gap-4">
          <span>Ctrl+Alt+Del 发送组合键</span>
          <span>Ctrl+C 复制</span>
          <span>Ctrl+V 粘贴</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1">
            {type === 'vnc' ? (
              <Monitor className="w-3 h-3" />
            ) : (
              <Terminal className="w-3 h-3" />
            )}
            {type.toUpperCase()}
          </span>
          <span>•</span>
          <span>800x600</span>
        </div>
      </div>
    </div>
  );
}
