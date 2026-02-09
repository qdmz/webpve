import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Login from './pages/Login';
import './index.css';

console.log('=== Testing HashRouter (alternative to BrowserRouter) ===');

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

const rootElement = document.getElementById('root');
console.log('Root element:', rootElement);

if (rootElement) {
  try {
    const root = ReactDOM.createRoot(rootElement);
    console.log('Creating React root with HashRouter...');

    root.render(
      <React.StrictMode>
        <QueryClientProvider client={queryClient}>
          <HashRouter>
            <Routes>
              <Route path="/" element={<Login />} />
              <Route path="/login" element={<Login />} />
            </Routes>
          </HashRouter>
        </QueryClientProvider>
      </React.StrictMode>
    );

    console.log('✓ App with HashRouter rendered');
  } catch (error) {
    console.error('Failed to render:', error);
    rootElement.innerHTML = `
      <div style="padding: 20px; background: #fee; border: 2px solid #f00;">
        <h1 style="color: #c00;">Error rendering with HashRouter</h1>
        <pre>${String(error)}</pre>
      </div>
    `;
  }
} else {
  console.error('Root element not found');
  document.body.innerHTML = '<h1 style="color: red">Root element not found!</h1>';
}
