import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';

function SimpleTest() {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ color: 'blue' }}>✓ React is working!</h1>
      <p>This is a simple test page without routing.</p>
      <p>Current time: {new Date().toLocaleString()}</p>
    </div>
  );
}

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <SimpleTest />
    </React.StrictMode>
  );
} else {
  console.error('Root element not found');
}
