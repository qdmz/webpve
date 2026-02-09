import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

// 简单的测试组件
function TestApp() {
  return React.createElement('div', {
    style: {
      padding: '50px',
      textAlign: 'center',
      fontSize: '24px',
      fontFamily: 'Arial, sans-serif',
    }
  }, 'PVE管理系统 - 测试成功！');
}

// 获取根元素
const rootElement = document.getElementById('app');
if (!rootElement) {
  console.error('Root element not found');
  document.body.innerHTML = '<div style="padding:50px;text-align:center;color:red;">错误：找不到根元素</div>';
} else {
  console.log('Root element found:', rootElement);
  try {
    const root = ReactDOM.createRoot(rootElement);
    root.render(
      React.createElement(TestApp)
    );
    console.log('React app rendered successfully');
  } catch (error) {
    console.error('Error rendering React app:', error);
    rootElement.innerHTML = '<div style="padding:50px;text-align:center;color:red;">渲染错误：' + error.message + '</div>';
  }
}
