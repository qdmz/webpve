import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import './index.css';

console.log('=== Starting application ===');
console.log('DOM loaded:', !!document);
console.log('Root element check...');

// 全局错误处理 - 捕获未处理的 Promise 错误
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled Promise rejection:', event.reason);
  // 防止错误导致应用崩溃
  event.preventDefault();
});

// 全局错误处理 - 捕获运行时错误
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
});

// 创建React Query客户端
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000,
    },
  },
});

console.log('Query client created');

// 获取根元素
const rootElement = document.getElementById('root');
console.log('Root element:', rootElement);

if (!rootElement) {
  console.error('Root element not found!');
  // 在页面上显示错误信息
  document.body.innerHTML = `
    <div style="padding: 20px; background: #fee; border: 2px solid #f00;">
      <h1 style="color: #c00;">Error: Root element not found</h1>
      <p>Expected to find &lt;div id="root"&gt; but could not locate it.</p>
    </div>
  `;
  throw new Error('Root element not found');
}

console.log('Creating React root...');

// 创建根节点并渲染应用
  try {
    const root = ReactDOM.createRoot(rootElement);
    console.log('React root created, rendering app...');

    root.render(
      <React.StrictMode>
        <QueryClientProvider client={queryClient}>
          <HashRouter>
            <App />
          </HashRouter>
        </QueryClientProvider>
      </React.StrictMode>
    );

  console.log('✓ App rendered successfully');
} catch (error) {
  console.error('Failed to render app:', error);
  document.body.innerHTML = `
    <div style="padding: 20px; background: #fee; border: 2px solid #f00;">
      <h1 style="color: #c00;">Error rendering app</h1>
      <pre style="background: #fff; padding: 10px; overflow: auto;">${String(error)}</pre>
    </div>
  `;
  throw error;
}
