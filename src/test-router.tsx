import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Login from './pages/Login';
import './index.css';

console.log('=== Testing React Router with Login Component ===');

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

// 受保护的路由组件（简化版，不使用localStorage）
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  console.log('ProtectedRoute check: always allowing access');
  return <>{children}</>;
}

const rootElement = document.getElementById('root');
console.log('Root element:', rootElement);

if (rootElement) {
  try {
    const root = ReactDOM.createRoot(rootElement);
    console.log('Creating React root with BrowserRouter...');

    root.render(
      <React.StrictMode>
        <QueryClientProvider client={queryClient}>
          <BrowserRouter>
            <Routes>
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <Login />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </QueryClientProvider>
      </React.StrictMode>
    );

    console.log('✓ App with React Router rendered');
  } catch (error) {
    console.error('Failed to render:', error);
    rootElement.innerHTML = `
      <div style="padding: 20px; background: #fee; border: 2px solid #f00;">
        <h1 style="color: #c00;">Error rendering with React Router</h1>
        <pre>${String(error)}</pre>
      </div>
    `;
  }
} else {
  console.error('Root element not found');
  document.body.innerHTML = '<h1 style="color: red">Root element not found!</h1>';
}
