import React from 'react';

export default function App() {
  console.log('App component rendered');
  
  return (
    <div style={{ 
      padding: '50px', 
      textAlign: 'center', 
      fontSize: '24px',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1>PVE管理系统</h1>
      <p>应用正在运行！</p>
      <p style={{ fontSize: '16px', color: '#666' }}>
        如果你看到这个页面，说明React应用已成功加载。
      </p>
      <button 
        onClick={() => alert('按钮点击成功！')}
        style={{
          padding: '10px 20px',
          fontSize: '16px',
          cursor: 'pointer',
          marginTop: '20px'
        }}
      >
        点击测试
      </button>
    </div>
  );
}
