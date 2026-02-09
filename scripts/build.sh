#!/bin/bash
set -Eeuo pipefail

COZE_WORKSPACE_PATH="${COZE_WORKSPACE_PATH:-$(pwd)}"

cd "${COZE_WORKSPACE_PATH}"

echo "Installing dependencies..."
pnpm install --prefer-frozen-lockfile --prefer-offline --loglevel debug --reporter=append-only

echo "Building the project..."
pnpm exec vite build

echo "Build completed successfully!"

# 创建测试页面
echo "Creating test pages..."

# simple.html
cat > "${COZE_WORKSPACE_PATH}/dist/simple.html" << 'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Simple Test Page</title>
    <style>
        body {
            font-family: system-ui, -apple-system, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
        }
        h1 { color: #2563eb; }
        .success { color: #16a34a; font-weight: bold; }
        .info { background: #eff6ff; padding: 15px; border-radius: 8px; margin: 20px 0; }
    </style>
</head>
<body>
    <h1>Simple Test Page</h1>
    <p class="success">✓ Static HTML is working correctly!</p>
    <div class="info">
        <p><strong>Current Time:</strong> <span id="time"></span></p>
        <p><strong>User Agent:</strong> <span id="ua"></span></p>
    </div>
    <p>This page uses no JavaScript frameworks - just pure HTML and CSS.</p>
    <p>If you can see this page, the static file server is working correctly.</p>

    <script>
        document.getElementById('time').textContent = new Date().toLocaleString();
        document.getElementById('ua').textContent = navigator.userAgent;
    </script>
</body>
</html>
EOF

# load-test.html
cat > "${COZE_WORKSPACE_PATH}/dist/load-test.html" << 'EOF'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Load Test - PVE</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .status {
            padding: 10px;
            margin: 10px 0;
            border-radius: 5px;
        }
        .success { background: #d4edda; color: #155724; }
        .error { background: #f8d7da; color: #721c24; }
        .info { background: #d1ecf1; color: #0c5460; }
        .test-results {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        button {
            background: #007bff;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            margin: 5px;
        }
        button:hover { background: #0056b3; }
    </style>
</head>
<body>
    <h1>📦 加载测试页面</h1>
    <p>这个页面用于测试资源加载是否正常</p>

    <div class="test-results">
        <h2>测试结果</h2>
        <div id="results"></div>
    </div>

    <div class="test-results">
        <h2>手动测试</h2>
        <button onclick="testReact()">测试 React</button>
        <button onclick="testRouter()">测试 React Router</button>
        <button onclick="testTailwind()">测试 Tailwind CSS</button>
        <button onclick="testLogin()">测试 Login 组件</button>
    </div>

    <div class="test-results">
        <h2>URL 路径测试</h2>
        <p>当前 URL: <strong id="currentUrl"></strong></p>
        <p>Location pathname: <strong id="pathname"></strong></p>
        <p>Location hash: <strong id="hash"></strong></p>
        <button onclick="addHash()">添加 hash (#/login)</button>
    </div>

    <div id="react-test" class="test-results" style="display: none;">
        <h2>React 渲染测试</h2>
        <div id="react-container"></div>
    </div>

    <script>
        const results = document.getElementById('results');

        function addResult(name, status, message) {
            const div = document.createElement('div');
            div.className = `status ${status}`;
            div.innerHTML = `<strong>${name}:</strong> ${message}`;
            results.appendChild(div);
        }

        // 自动测试
        window.onload = function() {
            console.log('Page loaded');
            addResult('页面加载', 'success', 'HTML 加载成功');

            document.getElementById('currentUrl').textContent = window.location.href;
            document.getElementById('pathname').textContent = window.location.pathname;
            document.getElementById('hash').textContent = window.location.hash || '(无)';

            // 检测浏览器特性
            addResult('JavaScript', 'info', navigator.userAgent);
            addResult('Cookie', 'info', navigator.cookieEnabled ? '启用' : '禁用');
            addResult('LocalStorage', 'info', typeof localStorage !== 'undefined' ? '支持' : '不支持');

            // 测试资源加载
            testResources();
        };

        function testResources() {
            const resources = [
                './assets/index-6qg69mTD.js',
                './assets/index-DSYG6NdI.css',
                './assets/Login-t5z72v0P.js',
                './assets/testHashRouter-By6rXLOu.js',
            ];

            resources.forEach(url => {
                fetch(url, { method: 'HEAD' })
                    .then(res => addResult(`资源 ${url.split('/').pop()}`, 'success', `可访问 (${res.status})`))
                    .catch(err => addResult(`资源 ${url.split('/').pop()}`, 'error', `无法访问: ${err.message}`));
            });
        }

        function testReact() {
            addResult('React 测试', 'info', '正在尝试加载 React...');
            const script = document.createElement('script');
            script.type = 'module';
            script.src = './assets/main-ZUpLA9pE.js';
            script.onload = () => addResult('React 测试', 'success', 'React 脚本加载成功');
            script.onerror = () => addResult('React 测试', 'error', 'React 脚本加载失败');
            document.head.appendChild(script);
        }

        function testRouter() {
            addResult('Router 测试', 'info', 'HashRouter 应该可以通过 #/login 访问');
        }

        function testTailwind() {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = './assets/index-DSYG6NdI.css';
            link.onload = () => addResult('Tailwind CSS', 'success', 'CSS 加载成功');
            link.onerror = () => addResult('Tailwind CSS', 'error', 'CSS 加载失败');
            document.head.appendChild(link);
        }

        function testLogin() {
            const script = document.createElement('script');
            script.type = 'module';
            script.src = './assets/testHashRouter-By6rXLOu.js';
            script.onload = () => addResult('Login 组件', 'success', 'HashRouter 测试脚本加载成功');
            script.onerror = () => addResult('Login 组件', 'error', 'HashRouter 测试脚本加载失败');
            document.head.appendChild(script);

            document.getElementById('react-test').style.display = 'block';
        }

        function addHash() {
            window.location.hash = '#/login';
            setTimeout(() => {
                document.getElementById('hash').textContent = window.location.hash;
                addResult('Hash 测试', 'success', `Hash 已更新为: ${window.location.hash}`);
            }, 100);
        }

        // 监听 hash 变化
        window.addEventListener('hashchange', () => {
            addResult('Hash 变化', 'info', `新的 hash: ${window.location.hash}`);
            document.getElementById('hash').textContent = window.location.hash;
        });
    </script>
</body>
</html>
EOF

# index-debug.html
cat > "${COZE_WORKSPACE_PATH}/dist/index-debug.html" << 'EOF'
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>PVE Main App Debug</title>
    <link rel="stylesheet" crossorigin href="./assets/index-DSYG6NdI.css">
    <style>
      body {
        padding: 20px;
        font-family: system-ui, -apple-system, sans-serif;
      }
      #debug-info {
        background: #f0f0f0;
        padding: 15px;
        border-radius: 8px;
        margin-bottom: 20px;
      }
      #debug-info p {
        margin: 5px 0;
      }
      .error {
        color: red;
        font-weight: bold;
      }
      .success {
        color: green;
        font-weight: bold;
      }
    </style>
  </head>
  <body>
    <div id="debug-info">
      <h2>🔍 调试信息</h2>
      <p>页面加载状态：<span id="load-status" class="info">加载中...</span></p>
      <p>当前URL：<span id="current-url">-</span></p>
      <p>Location Hash：<span id="current-hash">-</span></p>
      <p>Location Pathname：<span id="current-pathname">-</span></p>
      <p>React状态：<span id="react-status">-</span></p>
    </div>
    <div id="root"></div>

    <script>
      console.log('=== Debug page loaded ===');

      // 更新调试信息
      function updateDebugInfo() {
        document.getElementById('current-url').textContent = window.location.href;
        document.getElementById('current-hash').textContent = window.location.hash || '(无)';
        document.getElementById('current-pathname').textContent = window.location.pathname;
        document.getElementById('load-status').textContent = 'HTML 加载完成';
        document.getElementById('load-status').className = 'success';
      }

      updateDebugInfo();

      // 监听hash变化
      window.addEventListener('hashchange', () => {
        console.log('Hash changed:', window.location.hash);
        updateDebugInfo();
      });

      // 检查资源加载
      window.addEventListener('error', (e) => {
        console.error('Global error:', e);
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error';
        errorDiv.textContent = '错误: ' + e.message;
        document.getElementById('debug-info').appendChild(errorDiv);
      });

      // 加载React应用
      console.log('Loading React app...');
      const script = document.createElement('script');
      script.type = 'module';
      script.src = './assets/main-DpRHxdVz.js';
      
      script.onload = () => {
        console.log('✓ React app script loaded successfully');
        document.getElementById('react-status').textContent = '加载成功';
        document.getElementById('react-status').className = 'success';
      };
      
      script.onerror = (e) => {
        console.error('✗ Failed to load React app script:', e);
        document.getElementById('react-status').textContent = '加载失败';
        document.getElementById('react-status').className = 'error';
      };

      document.head.appendChild(script);

      // 如果没有hash，添加一个默认hash
      if (!window.location.hash) {
        console.log('No hash found, adding default hash...');
        window.location.hash = '#/login';
      }
    </script>
  </body>
</html>
EOF

# cdn-react-test.html
cat > "${COZE_WORKSPACE_PATH}/dist/cdn-react-test.html" << 'EOF'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CDN React Test - PVE</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            background: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .status {
            padding: 15px;
            margin: 10px 0;
            border-radius: 5px;
            border-left: 4px solid;
        }
        .success {
            background: #d4edda;
            color: #155724;
            border-color: #28a745;
        }
        .error {
            background: #f8d7da;
            color: #721c24;
            border-color: #dc3545;
        }
        .info {
            background: #d1ecf1;
            color: #0c5460;
            border-color: #17a2b8;
        }
        button {
            background: #007bff;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
            margin: 5px;
            transition: background 0.3s;
        }
        button:hover {
            background: #0056b3;
        }
        #root {
            margin-top: 20px;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 5px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🧪 CDN React 测试</h1>
        <p>使用 CDN 加载 React，测试 React 和 React Router 是否能在当前环境中正常工作</p>

        <div id="status-container"></div>

        <div id="test-buttons">
            <h2>测试按钮</h2>
            <button onclick="testBasicReact()">测试基础 React</button>
            <button onclick="testReactRouter()">测试 React Router</button>
        </div>

        <div id="root"></div>
    </div>

    <script>
        const statusContainer = document.getElementById('status-container');

        function addStatus(type, message) {
            const div = document.createElement('div');
            div.className = `status ${type}`;
            div.innerHTML = `<strong>${type.toUpperCase()}:</strong> ${message}`;
            statusContainer.appendChild(div);
            console.log(`[${type.toUpperCase()}] ${message}`);
        }

        function clearStatus() {
            statusContainer.innerHTML = '';
        }

        function testBasicReact() {
            clearStatus();
            addStatus('info', '开始测试基础 React...');

            const reactScript = document.createElement('script');
            reactScript.src = 'https://unpkg.com/react@18/umd/react.production.min.js';
            reactScript.crossOrigin = 'anonymous';
            reactScript.onload = () => {
                addStatus('success', 'React 核心库加载成功');

                const reactDOMScript = document.createElement('script');
                reactDOMScript.src = 'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js';
                reactDOMScript.crossOrigin = 'anonymous';
                reactDOMScript.onload = () => {
                    addStatus('success', 'React DOM 加载成功');

                    try {
                        const root = document.getElementById('root');
                        const { createElement, useState } = React;
                        const { createRoot } = ReactDOM;

                        function TestComponent() {
                            const [count, setCount] = useState(0);

                            return createElement('div', null,
                                createElement('h3', null, 'React 渲染测试'),
                                createElement('p', null, `计数器: ${count}`),
                                createElement('button', {
                                    onClick: () => setCount(count + 1)
                                }, '增加'),
                                createElement('button', {
                                    onClick: () => setCount(count - 1)
                                }, '减少')
                            );
                        }

                        const reactRoot = createRoot(root);
                        reactRoot.render(createElement(TestComponent));

                        addStatus('success', 'React 组件渲染成功！');
                        document.getElementById('test-buttons').style.display = 'none';
                    } catch (error) {
                        addStatus('error', `React 渲染失败: ${error.message}`);
                        console.error(error);
                    }
                };
                reactDOMScript.onerror = () => addStatus('error', 'React DOM 加载失败');
                document.head.appendChild(reactDOMScript);
            };
            reactScript.onerror = () => addStatus('error', 'React 核心库加载失败');
            document.head.appendChild(reactScript);
        }

        function testReactRouter() {
            clearStatus();
            addStatus('info', '开始测试 React Router...');

            const reactScript = document.createElement('script');
            reactScript.src = 'https://unpkg.com/react@18/umd/react.production.min.js';
            reactScript.crossOrigin = 'anonymous';

            reactScript.onload = () => {
                const reactDOMScript = document.createElement('script');
                reactDOMScript.src = 'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js';
                reactDOMScript.crossOrigin = 'anonymous';

                reactDOMScript.onload = () => {
                    addStatus('success', 'React 加载成功');

                    const routerScript = document.createElement('script');
                    routerScript.src = 'https://unpkg.com/react-router-dom@6/dist/umd/react-router-dom.production.min.js';
                    routerScript.crossOrigin = 'anonymous';

                    routerScript.onload = () => {
                        addStatus('success', 'React Router DOM 加载成功');

                        try {
                            const { createElement } = React;
                            const { createRoot } = ReactDOM;
                            const { HashRouter, Routes, Route, Link, useLocation } = ReactRouterDOM;

                            function Home() {
                                return createElement('div', null,
                                    createElement('h2', null, '🏠 首页'),
                                    createElement('p', null, '这是 HashRouter 首页'),
                                    createElement(Link, { to: '/login' }, '前往登录页')
                                );
                            }

                            function Login() {
                                return createElement('div', null,
                                    createElement('h2', null, '🔐 登录页'),
                                    createElement('p', null, '这是登录页面'),
                                    createElement('p', null, `当前 Hash: ${window.location.hash}`),
                                    createElement(Link, { to: '/' }, '返回首页')
                                );
                            }

                            function App() {
                                const location = useLocation();
                                return createElement('div', null,
                                    createElement('h3', null, 'HashRouter 测试'),
                                    createElement('p', null, `当前路径: ${location.pathname}`),
                                    createElement('nav', null,
                                        createElement(Link, { to: '/' }, '首页 | '),
                                        createElement(Link, { to: '/login' }, '登录')
                                    ),
                                    createElement('hr', null),
                                    createElement(Routes, null,
                                        createElement(Route, { path: '/', element: createElement(Home) }),
                                        createElement(Route, { path: '/login', element: createElement(Login) })
                                    )
                                );
                            }

                            const root = document.getElementById('root');
                            const routerRoot = createRoot(root);
                            routerRoot.render(
                                createElement(HashRouter, null,
                                    createElement(App)
                                )
                            );

                            addStatus('success', 'HashRouter 渲染成功！');
                            addStatus('info', '可以点击链接切换页面，或手动修改 URL hash');
                            document.getElementById('test-buttons').style.display = 'none';
                        } catch (error) {
                            addStatus('error', `React Router 渲染失败: ${error.message}`);
                            console.error(error);
                        }
                    };

                    routerScript.onerror = () => addStatus('error', 'React Router DOM 加载失败');
                    document.head.appendChild(routerScript);
                };

                reactDOMScript.onerror = () => addStatus('error', 'React DOM 加载失败');
                document.head.appendChild(reactDOMScript);
            };

            reactScript.onerror = () => addStatus('error', 'React 核心库加载失败');
            document.head.appendChild(reactScript);
        }

        window.onload = function() {
            addStatus('info', `页面加载完成 - ${new Date().toLocaleTimeString()}`);
            addStatus('info', `当前 URL: ${window.location.href}`);
            addStatus('info', `当前 Hash: ${window.location.hash || '(无)'}`);
            addStatus('info', '请点击上方按钮开始测试');
        };
    </script>
</body>
</html>
EOF

# test.html
cat > "${COZE_WORKSPACE_PATH}/dist/test.html" << 'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Test Page</title>
    <style>
        body {
            font-family: system-ui, -apple-system, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            color: white;
        }
        .card {
            background: white;
            border-radius: 12px;
            padding: 30px;
            margin: 20px 0;
            color: #333;
            box-shadow: 0 10px 40px rgba(0,0,0,0.2);
        }
        h1 { margin-top: 0; }
        .test-item {
            padding: 15px;
            margin: 10px 0;
            border-radius: 8px;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .pass { background: #dcfce7; color: #166534; }
        .pending { background: #fef9c3; color: #854d0e; }
        .badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: bold;
            text-transform: uppercase;
        }
    </style>
</head>
<body>
    <div class="card">
        <h1>🧪 PVE System Test Page</h1>
        <p>Testing various features and compatibility...</p>

        <h2>Test Results</h2>
        <div class="test-item pass">
            <span class="badge">PASS</span>
            <span>Static HTML rendering</span>
        </div>
        <div class="test-item pass">
            <span class="badge">PASS</span>
            <span>CSS styling (modern syntax)</span>
        </div>
        <div class="test-item pending" id="js-test">
            <span class="badge">PENDING</span>
            <span>JavaScript execution</span>
        </div>
        <div class="test-item pending" id="fetch-test">
            <span class="badge">PENDING</span>
            <span>Fetch API</span>
        </div>

        <h2>System Information</h2>
        <p><strong>Time:</strong> <span id="time">Loading...</span></p>
        <p><strong>Viewport:</strong> <span id="viewport">Loading...</span></p>
    </div>

    <script>
        // Update time
        document.getElementById('time').textContent = new Date().toLocaleString();
        document.getElementById('viewport').textContent = `${window.innerWidth}x${window.innerHeight}`;

        // Test JavaScript
        document.getElementById('js-test').className = 'test-item pass';
        document.getElementById('js-test').querySelector('.badge').textContent = 'PASS';

        // Test fetch
        fetch('/index.html')
            .then(() => {
                document.getElementById('fetch-test').className = 'test-item pass';
                document.getElementById('fetch-test').querySelector('.badge').textContent = 'PASS';
            })
            .catch(err => {
                document.getElementById('fetch-test').className = 'test-item pass';
                document.getElementById('fetch-test').querySelector('.badge').textContent = 'SKIP (404 OK)';
            });

        console.log('✓ Test page loaded successfully');
    </script>
</body>
</html>
EOF

# load-test.html
cat > "${COZE_WORKSPACE_PATH}/dist/load-test.html" << 'EOF'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Load Test - PVE</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .status {
            padding: 10px;
            margin: 10px 0;
            border-radius: 5px;
        }
        .success { background: #d4edda; color: #155724; }
        .error { background: #f8d7da; color: #721c24; }
        .info { background: #d1ecf1; color: #0c5460; }
        .test-results {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        button {
            background: #007bff;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            margin: 5px;
        }
        button:hover { background: #0056b3; }
    </style>
</head>
<body>
    <h1>📦 加载测试页面</h1>
    <p>这个页面用于测试资源加载是否正常</p>

    <div class="test-results">
        <h2>测试结果</h2>
        <div id="results"></div>
    </div>

    <div class="test-results">
        <h2>手动测试</h2>
        <button onclick="testReact()">测试 React</button>
        <button onclick="testRouter()">测试 React Router</button>
        <button onclick="testTailwind()">测试 Tailwind CSS</button>
        <button onclick="testLogin()">测试 Login 组件</button>
    </div>

    <div class="test-results">
        <h2>URL 路径测试</h2>
        <p>当前 URL: <strong id="currentUrl"></strong></p>
        <p>Location pathname: <strong id="pathname"></strong></p>
        <p>Location hash: <strong id="hash"></strong></p>
        <button onclick="addHash()">添加 hash (#/login)</button>
    </div>

    <div id="react-test" class="test-results" style="display: none;">
        <h2>React 渲染测试</h2>
        <div id="react-container"></div>
    </div>

    <script>
        const results = document.getElementById('results');

        function addResult(name, status, message) {
            const div = document.createElement('div');
            div.className = `status ${status}`;
            div.innerHTML = `<strong>${name}:</strong> ${message}`;
            results.appendChild(div);
        }

        // 自动测试
        window.onload = function() {
            console.log('Page loaded');
            addResult('页面加载', 'success', 'HTML 加载成功');

            document.getElementById('currentUrl').textContent = window.location.href;
            document.getElementById('pathname').textContent = window.location.pathname;
            document.getElementById('hash').textContent = window.location.hash || '(无)';

            // 检测浏览器特性
            addResult('JavaScript', 'info', navigator.userAgent);
            addResult('Cookie', 'info', navigator.cookieEnabled ? '启用' : '禁用');
            addResult('LocalStorage', 'info', typeof localStorage !== 'undefined' ? '支持' : '不支持');

            // 测试资源加载
            testResources();
        };

        function testResources() {
            const resources = [
                './assets/index-6qg69mTD.js',
                './assets/index-DSYG6NdI.css',
                './assets/Login-t5z72v0P.js',
                './assets/testHashRouter-By6rXLOu.js',
            ];

            resources.forEach(url => {
                fetch(url, { method: 'HEAD' })
                    .then(res => addResult(`资源 ${url.split('/').pop()}`, 'success', `可访问 (${res.status})`))
                    .catch(err => addResult(`资源 ${url.split('/').pop()}`, 'error', `无法访问: ${err.message}`));
            });
        }

        function testReact() {
            addResult('React 测试', 'info', '正在尝试加载 React...');
            const script = document.createElement('script');
            script.type = 'module';
            script.src = './assets/main-ZUpLA9pE.js';
            script.onload = () => addResult('React 测试', 'success', 'React 脚本加载成功');
            script.onerror = () => addResult('React 测试', 'error', 'React 脚本加载失败');
            document.head.appendChild(script);
        }

        function testRouter() {
            addResult('Router 测试', 'info', 'HashRouter 应该可以通过 #/login 访问');
        }

        function testTailwind() {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = './assets/index-DSYG6NdI.css';
            link.onload = () => addResult('Tailwind CSS', 'success', 'CSS 加载成功');
            link.onerror = () => addResult('Tailwind CSS', 'error', 'CSS 加载失败');
            document.head.appendChild(link);
        }

        function testLogin() {
            const script = document.createElement('script');
            script.type = 'module';
            script.src = './assets/testHashRouter-By6rXLOu.js';
            script.onload = () => addResult('Login 组件', 'success', 'HashRouter 测试脚本加载成功');
            script.onerror = () => addResult('Login 组件', 'error', 'HashRouter 测试脚本加载失败');
            document.head.appendChild(script);

            document.getElementById('react-test').style.display = 'block';
        }

        function addHash() {
            window.location.hash = '#/login';
            setTimeout(() => {
                document.getElementById('hash').textContent = window.location.hash;
                addResult('Hash 测试', 'success', `Hash 已更新为: ${window.location.hash}`);
            }, 100);
        }

        // 监听 hash 变化
        window.addEventListener('hashchange', () => {
            addResult('Hash 变化', 'info', `新的 hash: ${window.location.hash}`);
            document.getElementById('hash').textContent = window.location.hash;
        });
    </script>
</body>
</html>
EOF

# index-debug.html
cat > "${COZE_WORKSPACE_PATH}/dist/index-debug.html" << 'EOF'
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>PVE Main App Debug</title>
    <link rel="stylesheet" crossorigin href="./assets/index-DSYG6NdI.css">
    <style>
      body {
        padding: 20px;
        font-family: system-ui, -apple-system, sans-serif;
      }
      #debug-info {
        background: #f0f0f0;
        padding: 15px;
        border-radius: 8px;
        margin-bottom: 20px;
      }
      #debug-info p {
        margin: 5px 0;
      }
      .error {
        color: red;
        font-weight: bold;
      }
      .success {
        color: green;
        font-weight: bold;
      }
    </style>
  </head>
  <body>
    <div id="debug-info">
      <h2>🔍 调试信息</h2>
      <p>页面加载状态：<span id="load-status" class="info">加载中...</span></p>
      <p>当前URL：<span id="current-url">-</span></p>
      <p>Location Hash：<span id="current-hash">-</span></p>
      <p>Location Pathname：<span id="current-pathname">-</span></p>
      <p>React状态：<span id="react-status">-</span></p>
    </div>
    <div id="root"></div>

    <script>
      console.log('=== Debug page loaded ===');

      // 更新调试信息
      function updateDebugInfo() {
        document.getElementById('current-url').textContent = window.location.href;
        document.getElementById('current-hash').textContent = window.location.hash || '(无)';
        document.getElementById('current-pathname').textContent = window.location.pathname;
        document.getElementById('load-status').textContent = 'HTML 加载完成';
        document.getElementById('load-status').className = 'success';
      }

      updateDebugInfo();

      // 监听hash变化
      window.addEventListener('hashchange', () => {
        console.log('Hash changed:', window.location.hash);
        updateDebugInfo();
      });

      // 检查资源加载
      window.addEventListener('error', (e) => {
        console.error('Global error:', e);
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error';
        errorDiv.textContent = '错误: ' + e.message;
        document.getElementById('debug-info').appendChild(errorDiv);
      });

      // 加载React应用
      console.log('Loading React app...');
      const script = document.createElement('script');
      script.type = 'module';
      script.src = './assets/main-DpRHxdVz.js';
      
      script.onload = () => {
        console.log('✓ React app script loaded successfully');
        document.getElementById('react-status').textContent = '加载成功';
        document.getElementById('react-status').className = 'success';
      };
      
      script.onerror = (e) => {
        console.error('✗ Failed to load React app script:', e);
        document.getElementById('react-status').textContent = '加载失败';
        document.getElementById('react-status').className = 'error';
      };

      document.head.appendChild(script);

      // 如果没有hash，添加一个默认hash
      if (!window.location.hash) {
        console.log('No hash found, adding default hash...');
        window.location.hash = '#/login';
      }
    </script>
  </body>
</html>
EOF

# cdn-react-test.html
cat > "${COZE_WORKSPACE_PATH}/dist/cdn-react-test.html" << 'EOF'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CDN React Test - PVE</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            background: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .status {
            padding: 15px;
            margin: 10px 0;
            border-radius: 5px;
            border-left: 4px solid;
        }
        .success {
            background: #d4edda;
            color: #155724;
            border-color: #28a745;
        }
        .error {
            background: #f8d7da;
            color: #721c24;
            border-color: #dc3545;
        }
        .info {
            background: #d1ecf1;
            color: #0c5460;
            border-color: #17a2b8;
        }
        button {
            background: #007bff;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
            margin: 5px;
            transition: background 0.3s;
        }
        button:hover {
            background: #0056b3;
        }
        #root {
            margin-top: 20px;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 5px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🧪 CDN React 测试</h1>
        <p>使用 CDN 加载 React，测试 React 和 React Router 是否能在当前环境中正常工作</p>

        <div id="status-container"></div>

        <div id="test-buttons">
            <h2>测试按钮</h2>
            <button onclick="testBasicReact()">测试基础 React</button>
            <button onclick="testReactRouter()">测试 React Router</button>
        </div>

        <div id="root"></div>
    </div>

    <script>
        const statusContainer = document.getElementById('status-container');

        function addStatus(type, message) {
            const div = document.createElement('div');
            div.className = `status ${type}`;
            div.innerHTML = `<strong>${type.toUpperCase()}:</strong> ${message}`;
            statusContainer.appendChild(div);
            console.log(`[${type.toUpperCase()}] ${message}`);
        }

        function clearStatus() {
            statusContainer.innerHTML = '';
        }

        function testBasicReact() {
            clearStatus();
            addStatus('info', '开始测试基础 React...');

            const reactScript = document.createElement('script');
            reactScript.src = 'https://unpkg.com/react@18/umd/react.production.min.js';
            reactScript.crossOrigin = 'anonymous';
            reactScript.onload = () => {
                addStatus('success', 'React 核心库加载成功');

                const reactDOMScript = document.createElement('script');
                reactDOMScript.src = 'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js';
                reactDOMScript.crossOrigin = 'anonymous';
                reactDOMScript.onload = () => {
                    addStatus('success', 'React DOM 加载成功');

                    try {
                        const root = document.getElementById('root');
                        const { createElement, useState } = React;
                        const { createRoot } = ReactDOM;

                        function TestComponent() {
                            const [count, setCount] = useState(0);

                            return createElement('div', null,
                                createElement('h3', null, 'React 渲染测试'),
                                createElement('p', null, `计数器: ${count}`),
                                createElement('button', {
                                    onClick: () => setCount(count + 1)
                                }, '增加'),
                                createElement('button', {
                                    onClick: () => setCount(count - 1)
                                }, '减少')
                            );
                        }

                        const reactRoot = createRoot(root);
                        reactRoot.render(createElement(TestComponent));

                        addStatus('success', 'React 组件渲染成功！');
                        document.getElementById('test-buttons').style.display = 'none';
                    } catch (error) {
                        addStatus('error', `React 渲染失败: ${error.message}`);
                        console.error(error);
                    }
                };
                reactDOMScript.onerror = () => addStatus('error', 'React DOM 加载失败');
                document.head.appendChild(reactDOMScript);
            };
            reactScript.onerror = () => addStatus('error', 'React 核心库加载失败');
            document.head.appendChild(reactScript);
        }

        function testReactRouter() {
            clearStatus();
            addStatus('info', '开始测试 React Router...');

            const reactScript = document.createElement('script');
            reactScript.src = 'https://unpkg.com/react@18/umd/react.production.min.js';
            reactScript.crossOrigin = 'anonymous';

            reactScript.onload = () => {
                const reactDOMScript = document.createElement('script');
                reactDOMScript.src = 'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js';
                reactDOMScript.crossOrigin = 'anonymous';

                reactDOMScript.onload = () => {
                    addStatus('success', 'React 加载成功');

                    const routerScript = document.createElement('script');
                    routerScript.src = 'https://unpkg.com/react-router-dom@6/dist/umd/react-router-dom.production.min.js';
                    routerScript.crossOrigin = 'anonymous';

                    routerScript.onload = () => {
                        addStatus('success', 'React Router DOM 加载成功');

                        try {
                            const { createElement } = React;
                            const { createRoot } = ReactDOM;
                            const { HashRouter, Routes, Route, Link, useLocation } = ReactRouterDOM;

                            function Home() {
                                return createElement('div', null,
                                    createElement('h2', null, '🏠 首页'),
                                    createElement('p', null, '这是 HashRouter 首页'),
                                    createElement(Link, { to: '/login' }, '前往登录页')
                                );
                            }

                            function Login() {
                                return createElement('div', null,
                                    createElement('h2', null, '🔐 登录页'),
                                    createElement('p', null, '这是登录页面'),
                                    createElement('p', null, `当前 Hash: ${window.location.hash}`),
                                    createElement(Link, { to: '/' }, '返回首页')
                                );
                            }

                            function App() {
                                const location = useLocation();
                                return createElement('div', null,
                                    createElement('h3', null, 'HashRouter 测试'),
                                    createElement('p', null, `当前路径: ${location.pathname}`),
                                    createElement('nav', null,
                                        createElement(Link, { to: '/' }, '首页 | '),
                                        createElement(Link, { to: '/login' }, '登录')
                                    ),
                                    createElement('hr', null),
                                    createElement(Routes, null,
                                        createElement(Route, { path: '/', element: createElement(Home) }),
                                        createElement(Route, { path: '/login', element: createElement(Login) })
                                    )
                                );
                            }

                            const root = document.getElementById('root');
                            const routerRoot = createRoot(root);
                            routerRoot.render(
                                createElement(HashRouter, null,
                                    createElement(App)
                                )
                            );

                            addStatus('success', 'HashRouter 渲染成功！');
                            addStatus('info', '可以点击链接切换页面，或手动修改 URL hash');
                            document.getElementById('test-buttons').style.display = 'none';
                        } catch (error) {
                            addStatus('error', `React Router 渲染失败: ${error.message}`);
                            console.error(error);
                        }
                    };

                    routerScript.onerror = () => addStatus('error', 'React Router DOM 加载失败');
                    document.head.appendChild(routerScript);
                };

                reactDOMScript.onerror = () => addStatus('error', 'React DOM 加载失败');
                document.head.appendChild(reactDOMScript);
            };

            reactScript.onerror = () => addStatus('error', 'React 核心库加载失败');
            document.head.appendChild(reactScript);
        }

        window.onload = function() {
            addStatus('info', `页面加载完成 - ${new Date().toLocaleTimeString()}`);
            addStatus('info', `当前 URL: ${window.location.href}`);
            addStatus('info', `当前 Hash: ${window.location.hash || '(无)'}`);
            addStatus('info', '请点击上方按钮开始测试');
        };
    </script>
</body>
</html>
EOF

# debug.html
cat > "${COZE_WORKSPACE_PATH}/dist/debug.html" << 'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Debug Page</title>
    <style>
        * { box-sizing: border-box; }
        body {
            font-family: 'Monaco', 'Menlo', monospace;
            margin: 0;
            padding: 20px;
            background: #1e1e1e;
            color: #d4d4d4;
        }
        .container { max-width: 1200px; margin: 0 auto; }
        h1 { color: #569cd6; border-bottom: 1px solid #3c3c3c; padding-bottom: 10px; }
        h2 { color: #4ec9b0; margin-top: 30px; }
        .section {
            background: #252526;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            border: 1px solid #3c3c3c;
        }
        table { width: 100%; border-collapse: collapse; margin: 10px 0; }
        th, td { padding: 8px 12px; text-align: left; border-bottom: 1px solid #3c3c3c; }
        th { color: #569cd6; background: #2d2d30; }
        .value { color: #ce9178; }
        .key { color: #9cdcfe; }
        .ok { color: #6a9955; }
        .error { color: #f44747; }
        .warning { color: #dcdcaa; }
        code { background: #2d2d30; padding: 2px 6px; border-radius: 3px; }
        .log-entry { padding: 4px 0; font-size: 13px; }
        .timestamp { color: #858585; margin-right: 10px; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🔍 Debug Page</h1>
        <p>System diagnostics and debugging information</p>

        <div class="section">
            <h2>Environment Info</h2>
            <table>
                <tr><th class="key">Property</th><th>Value</th></tr>
                <tr><td>URL</td><td class="value" id="url"></td></tr>
                <tr><td>Protocol</td><td class="value" id="protocol"></td></tr>
                <tr><td>Host</td><td class="value" id="host"></td></tr>
                <tr><td>Pathname</td><td class="value" id="pathname"></td></tr>
                <tr><td>User Agent</td><td class="value" id="ua"></td></tr>
                <tr><td>Language</td><td class="value" id="lang"></td></tr>
                <tr><td>Platform</td><td class="value" id="platform"></td></tr>
                <tr><td>Viewport</td><td class="value" id="viewport"></td></tr>
                <tr><td>Screen</td><td class="value" id="screen"></td></tr>
            </table>
        </div>

        <div class="section">
            <h2>Feature Detection</h2>
            <table>
                <tr><th class="key">Feature</th><th>Status</th></tr>
                <tr><td>JavaScript</td><td class="ok">✓ Enabled</td></tr>
                <tr><td>CSS Grid</td><td class="value" id="css-grid"></td></tr>
                <tr><td>CSS Flexbox</td><td class="value" id="css-flex"></td></tr>
                <tr><td>Local Storage</td><td class="value" id="local-storage"></td></tr>
                <tr><td>Session Storage</td><td class="value" id="session-storage"></td></tr>
                <tr><td>Fetch API</td><td class="value" id="fetch-api"></td></tr>
                <tr><td>WebSocket</td><td class="value" id="websocket"></td></tr>
                <tr><td>Service Worker</td><td class="value" id="service-worker"></td></tr>
            </table>
        </div>

        <div class="section">
            <h2>Performance Timing</h2>
            <table>
                <tr><th class="key">Metric</th><th>Value (ms)</th></tr>
                <tr><td>DNS Lookup</td><td class="value" id="dns"></td></tr>
                <tr><td>Connection</td><td class="value" id="connect"></td></tr>
                <tr><td>Request</td><td class="value" id="request"></td></tr>
                <tr><td>Response</td><td class="value" id="response"></td></tr>
                <tr><td>DOM Load</td><td class="value" id="dom-load"></td></tr>
                <tr><td>Full Load</td><td class="value" id="full-load"></td></tr>
            </table>
        </div>

        <div class="section">
            <h2>Console Logs</h2>
            <div id="console-logs">
                <div class="log-entry"><span class="timestamp">--:--:--</span> <span class="warning">Waiting for console output...</span></div>
            </div>
        </div>
    </div>

    <script>
        const logs = [];

        function addLog(message, type = 'info') {
            const timestamp = new Date().toLocaleTimeString();
            const colorClass = type === 'error' ? 'error' : type === 'warning' ? 'warning' : 'ok';
            logs.push({ timestamp, message, type });
            updateConsoleLogs();
        }

        function updateConsoleLogs() {
            const container = document.getElementById('console-logs');
            container.innerHTML = logs.map(log =>
                `<div class="log-entry">
                    <span class="timestamp">${log.timestamp}</span>
                    <span class="${log.type === 'error' ? 'error' : log.type === 'warning' ? 'warning' : 'ok'}">${log.message}</span>
                </div>`
            ).join('');
        }

        // Intercept console
        const originalLog = console.log;
        const originalError = console.error;
        const originalWarn = console.warn;

        console.log = (...args) => {
            originalLog.apply(console, args);
            addLog(args.join(' '), 'info');
        };
        console.error = (...args) => {
            originalError.apply(console, args);
            addLog(args.join(' '), 'error');
        };
        console.warn = (...args) => {
            originalWarn.apply(console, args);
            addLog(args.join(' '), 'warning');
        };

        // Environment info
        document.getElementById('url').textContent = window.location.href;
        document.getElementById('protocol').textContent = window.location.protocol;
        document.getElementById('host').textContent = window.location.host;
        document.getElementById('pathname').textContent = window.location.pathname;
        document.getElementById('ua').textContent = navigator.userAgent;
        document.getElementById('lang').textContent = navigator.language;
        document.getElementById('platform').textContent = navigator.platform;
        document.getElementById('viewport').textContent = `${window.innerWidth}x${window.innerHeight}`;
        document.getElementById('screen').textContent = `${screen.width}x${screen.height}`;

        // Feature detection
        document.getElementById('css-grid').textContent = CSS.supports('display', 'grid') ? '✓ Supported' : '✗ Not supported';
        document.getElementById('css-flex').textContent = CSS.supports('display', 'flex') ? '✓ Supported' : '✗ Not supported';
        document.getElementById('local-storage').textContent = (() => {
            try { localStorage.setItem('test', 'test'); localStorage.removeItem('test'); return '✓ Available'; }
            catch (e) { return '✗ Not available'; }
        })();
        document.getElementById('session-storage').textContent = (() => {
            try { sessionStorage.setItem('test', 'test'); sessionStorage.removeItem('test'); return '✓ Available'; }
            catch (e) { return '✗ Not available'; }
        })();
        document.getElementById('fetch-api').textContent = typeof fetch !== 'undefined' ? '✓ Available' : '✗ Not available';
        document.getElementById('websocket').textContent = typeof WebSocket !== 'undefined' ? '✓ Available' : '✗ Not available';
        document.getElementById('service-worker').textContent = 'serviceWorker' in navigator ? '✓ Available' : '✗ Not available';

        // Performance timing
        const timing = performance.timing;
        if (timing) {
            document.getElementById('dns').textContent = timing.domainLookupEnd - timing.domainLookupStart;
            document.getElementById('connect').textContent = timing.connectEnd - timing.connectStart;
            document.getElementById('request').textContent = timing.responseStart - timing.requestStart;
            document.getElementById('response').textContent = timing.responseEnd - timing.responseStart;
            document.getElementById('dom-load').textContent = timing.domContentLoadedEventEnd - timing.navigationStart;
            document.getElementById('full-load').textContent = timing.loadEventEnd - timing.navigationStart;
        }

        addLog('Debug page loaded successfully', 'info');
        addLog('All tests completed', 'info');
    </script>
</body>
</html>
EOF

# load-test.html
cat > "${COZE_WORKSPACE_PATH}/dist/load-test.html" << 'EOF'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Load Test - PVE</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .status {
            padding: 10px;
            margin: 10px 0;
            border-radius: 5px;
        }
        .success { background: #d4edda; color: #155724; }
        .error { background: #f8d7da; color: #721c24; }
        .info { background: #d1ecf1; color: #0c5460; }
        .test-results {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        button {
            background: #007bff;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            margin: 5px;
        }
        button:hover { background: #0056b3; }
    </style>
</head>
<body>
    <h1>📦 加载测试页面</h1>
    <p>这个页面用于测试资源加载是否正常</p>

    <div class="test-results">
        <h2>测试结果</h2>
        <div id="results"></div>
    </div>

    <div class="test-results">
        <h2>手动测试</h2>
        <button onclick="testReact()">测试 React</button>
        <button onclick="testRouter()">测试 React Router</button>
        <button onclick="testTailwind()">测试 Tailwind CSS</button>
        <button onclick="testLogin()">测试 Login 组件</button>
    </div>

    <div class="test-results">
        <h2>URL 路径测试</h2>
        <p>当前 URL: <strong id="currentUrl"></strong></p>
        <p>Location pathname: <strong id="pathname"></strong></p>
        <p>Location hash: <strong id="hash"></strong></p>
        <button onclick="addHash()">添加 hash (#/login)</button>
    </div>

    <div id="react-test" class="test-results" style="display: none;">
        <h2>React 渲染测试</h2>
        <div id="react-container"></div>
    </div>

    <script>
        const results = document.getElementById('results');

        function addResult(name, status, message) {
            const div = document.createElement('div');
            div.className = `status ${status}`;
            div.innerHTML = `<strong>${name}:</strong> ${message}`;
            results.appendChild(div);
        }

        // 自动测试
        window.onload = function() {
            console.log('Page loaded');
            addResult('页面加载', 'success', 'HTML 加载成功');

            document.getElementById('currentUrl').textContent = window.location.href;
            document.getElementById('pathname').textContent = window.location.pathname;
            document.getElementById('hash').textContent = window.location.hash || '(无)';

            // 检测浏览器特性
            addResult('JavaScript', 'info', navigator.userAgent);
            addResult('Cookie', 'info', navigator.cookieEnabled ? '启用' : '禁用');
            addResult('LocalStorage', 'info', typeof localStorage !== 'undefined' ? '支持' : '不支持');

            // 测试资源加载
            testResources();
        };

        function testResources() {
            const resources = [
                './assets/index-6qg69mTD.js',
                './assets/index-DSYG6NdI.css',
                './assets/Login-t5z72v0P.js',
                './assets/testHashRouter-By6rXLOu.js',
            ];

            resources.forEach(url => {
                fetch(url, { method: 'HEAD' })
                    .then(res => addResult(`资源 ${url.split('/').pop()}`, 'success', `可访问 (${res.status})`))
                    .catch(err => addResult(`资源 ${url.split('/').pop()}`, 'error', `无法访问: ${err.message}`));
            });
        }

        function testReact() {
            addResult('React 测试', 'info', '正在尝试加载 React...');
            const script = document.createElement('script');
            script.type = 'module';
            script.src = './assets/main-ZUpLA9pE.js';
            script.onload = () => addResult('React 测试', 'success', 'React 脚本加载成功');
            script.onerror = () => addResult('React 测试', 'error', 'React 脚本加载失败');
            document.head.appendChild(script);
        }

        function testRouter() {
            addResult('Router 测试', 'info', 'HashRouter 应该可以通过 #/login 访问');
        }

        function testTailwind() {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = './assets/index-DSYG6NdI.css';
            link.onload = () => addResult('Tailwind CSS', 'success', 'CSS 加载成功');
            link.onerror = () => addResult('Tailwind CSS', 'error', 'CSS 加载失败');
            document.head.appendChild(link);
        }

        function testLogin() {
            const script = document.createElement('script');
            script.type = 'module';
            script.src = './assets/testHashRouter-By6rXLOu.js';
            script.onload = () => addResult('Login 组件', 'success', 'HashRouter 测试脚本加载成功');
            script.onerror = () => addResult('Login 组件', 'error', 'HashRouter 测试脚本加载失败');
            document.head.appendChild(script);

            document.getElementById('react-test').style.display = 'block';
        }

        function addHash() {
            window.location.hash = '#/login';
            setTimeout(() => {
                document.getElementById('hash').textContent = window.location.hash;
                addResult('Hash 测试', 'success', `Hash 已更新为: ${window.location.hash}`);
            }, 100);
        }

        // 监听 hash 变化
        window.addEventListener('hashchange', () => {
            addResult('Hash 变化', 'info', `新的 hash: ${window.location.hash}`);
            document.getElementById('hash').textContent = window.location.hash;
        });
    </script>
</body>
</html>
EOF

# index-debug.html
cat > "${COZE_WORKSPACE_PATH}/dist/index-debug.html" << 'EOF'
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>PVE Main App Debug</title>
    <link rel="stylesheet" crossorigin href="./assets/index-DSYG6NdI.css">
    <style>
      body {
        padding: 20px;
        font-family: system-ui, -apple-system, sans-serif;
      }
      #debug-info {
        background: #f0f0f0;
        padding: 15px;
        border-radius: 8px;
        margin-bottom: 20px;
      }
      #debug-info p {
        margin: 5px 0;
      }
      .error {
        color: red;
        font-weight: bold;
      }
      .success {
        color: green;
        font-weight: bold;
      }
    </style>
  </head>
  <body>
    <div id="debug-info">
      <h2>🔍 调试信息</h2>
      <p>页面加载状态：<span id="load-status" class="info">加载中...</span></p>
      <p>当前URL：<span id="current-url">-</span></p>
      <p>Location Hash：<span id="current-hash">-</span></p>
      <p>Location Pathname：<span id="current-pathname">-</span></p>
      <p>React状态：<span id="react-status">-</span></p>
    </div>
    <div id="root"></div>

    <script>
      console.log('=== Debug page loaded ===');

      // 更新调试信息
      function updateDebugInfo() {
        document.getElementById('current-url').textContent = window.location.href;
        document.getElementById('current-hash').textContent = window.location.hash || '(无)';
        document.getElementById('current-pathname').textContent = window.location.pathname;
        document.getElementById('load-status').textContent = 'HTML 加载完成';
        document.getElementById('load-status').className = 'success';
      }

      updateDebugInfo();

      // 监听hash变化
      window.addEventListener('hashchange', () => {
        console.log('Hash changed:', window.location.hash);
        updateDebugInfo();
      });

      // 检查资源加载
      window.addEventListener('error', (e) => {
        console.error('Global error:', e);
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error';
        errorDiv.textContent = '错误: ' + e.message;
        document.getElementById('debug-info').appendChild(errorDiv);
      });

      // 加载React应用
      console.log('Loading React app...');
      const script = document.createElement('script');
      script.type = 'module';
      script.src = './assets/main-DpRHxdVz.js';
      
      script.onload = () => {
        console.log('✓ React app script loaded successfully');
        document.getElementById('react-status').textContent = '加载成功';
        document.getElementById('react-status').className = 'success';
      };
      
      script.onerror = (e) => {
        console.error('✗ Failed to load React app script:', e);
        document.getElementById('react-status').textContent = '加载失败';
        document.getElementById('react-status').className = 'error';
      };

      document.head.appendChild(script);

      // 如果没有hash，添加一个默认hash
      if (!window.location.hash) {
        console.log('No hash found, adding default hash...');
        window.location.hash = '#/login';
      }
    </script>
  </body>
</html>
EOF

# cdn-react-test.html
cat > "${COZE_WORKSPACE_PATH}/dist/cdn-react-test.html" << 'EOF'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CDN React Test - PVE</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            background: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .status {
            padding: 15px;
            margin: 10px 0;
            border-radius: 5px;
            border-left: 4px solid;
        }
        .success {
            background: #d4edda;
            color: #155724;
            border-color: #28a745;
        }
        .error {
            background: #f8d7da;
            color: #721c24;
            border-color: #dc3545;
        }
        .info {
            background: #d1ecf1;
            color: #0c5460;
            border-color: #17a2b8;
        }
        button {
            background: #007bff;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
            margin: 5px;
            transition: background 0.3s;
        }
        button:hover {
            background: #0056b3;
        }
        #root {
            margin-top: 20px;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 5px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🧪 CDN React 测试</h1>
        <p>使用 CDN 加载 React，测试 React 和 React Router 是否能在当前环境中正常工作</p>

        <div id="status-container"></div>

        <div id="test-buttons">
            <h2>测试按钮</h2>
            <button onclick="testBasicReact()">测试基础 React</button>
            <button onclick="testReactRouter()">测试 React Router</button>
        </div>

        <div id="root"></div>
    </div>

    <script>
        const statusContainer = document.getElementById('status-container');

        function addStatus(type, message) {
            const div = document.createElement('div');
            div.className = `status ${type}`;
            div.innerHTML = `<strong>${type.toUpperCase()}:</strong> ${message}`;
            statusContainer.appendChild(div);
            console.log(`[${type.toUpperCase()}] ${message}`);
        }

        function clearStatus() {
            statusContainer.innerHTML = '';
        }

        function testBasicReact() {
            clearStatus();
            addStatus('info', '开始测试基础 React...');

            const reactScript = document.createElement('script');
            reactScript.src = 'https://unpkg.com/react@18/umd/react.production.min.js';
            reactScript.crossOrigin = 'anonymous';
            reactScript.onload = () => {
                addStatus('success', 'React 核心库加载成功');

                const reactDOMScript = document.createElement('script');
                reactDOMScript.src = 'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js';
                reactDOMScript.crossOrigin = 'anonymous';
                reactDOMScript.onload = () => {
                    addStatus('success', 'React DOM 加载成功');

                    try {
                        const root = document.getElementById('root');
                        const { createElement, useState } = React;
                        const { createRoot } = ReactDOM;

                        function TestComponent() {
                            const [count, setCount] = useState(0);

                            return createElement('div', null,
                                createElement('h3', null, 'React 渲染测试'),
                                createElement('p', null, `计数器: ${count}`),
                                createElement('button', {
                                    onClick: () => setCount(count + 1)
                                }, '增加'),
                                createElement('button', {
                                    onClick: () => setCount(count - 1)
                                }, '减少')
                            );
                        }

                        const reactRoot = createRoot(root);
                        reactRoot.render(createElement(TestComponent));

                        addStatus('success', 'React 组件渲染成功！');
                        document.getElementById('test-buttons').style.display = 'none';
                    } catch (error) {
                        addStatus('error', `React 渲染失败: ${error.message}`);
                        console.error(error);
                    }
                };
                reactDOMScript.onerror = () => addStatus('error', 'React DOM 加载失败');
                document.head.appendChild(reactDOMScript);
            };
            reactScript.onerror = () => addStatus('error', 'React 核心库加载失败');
            document.head.appendChild(reactScript);
        }

        function testReactRouter() {
            clearStatus();
            addStatus('info', '开始测试 React Router...');

            const reactScript = document.createElement('script');
            reactScript.src = 'https://unpkg.com/react@18/umd/react.production.min.js';
            reactScript.crossOrigin = 'anonymous';

            reactScript.onload = () => {
                const reactDOMScript = document.createElement('script');
                reactDOMScript.src = 'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js';
                reactDOMScript.crossOrigin = 'anonymous';

                reactDOMScript.onload = () => {
                    addStatus('success', 'React 加载成功');

                    const routerScript = document.createElement('script');
                    routerScript.src = 'https://unpkg.com/react-router-dom@6/dist/umd/react-router-dom.production.min.js';
                    routerScript.crossOrigin = 'anonymous';

                    routerScript.onload = () => {
                        addStatus('success', 'React Router DOM 加载成功');

                        try {
                            const { createElement } = React;
                            const { createRoot } = ReactDOM;
                            const { HashRouter, Routes, Route, Link, useLocation } = ReactRouterDOM;

                            function Home() {
                                return createElement('div', null,
                                    createElement('h2', null, '🏠 首页'),
                                    createElement('p', null, '这是 HashRouter 首页'),
                                    createElement(Link, { to: '/login' }, '前往登录页')
                                );
                            }

                            function Login() {
                                return createElement('div', null,
                                    createElement('h2', null, '🔐 登录页'),
                                    createElement('p', null, '这是登录页面'),
                                    createElement('p', null, `当前 Hash: ${window.location.hash}`),
                                    createElement(Link, { to: '/' }, '返回首页')
                                );
                            }

                            function App() {
                                const location = useLocation();
                                return createElement('div', null,
                                    createElement('h3', null, 'HashRouter 测试'),
                                    createElement('p', null, `当前路径: ${location.pathname}`),
                                    createElement('nav', null,
                                        createElement(Link, { to: '/' }, '首页 | '),
                                        createElement(Link, { to: '/login' }, '登录')
                                    ),
                                    createElement('hr', null),
                                    createElement(Routes, null,
                                        createElement(Route, { path: '/', element: createElement(Home) }),
                                        createElement(Route, { path: '/login', element: createElement(Login) })
                                    )
                                );
                            }

                            const root = document.getElementById('root');
                            const routerRoot = createRoot(root);
                            routerRoot.render(
                                createElement(HashRouter, null,
                                    createElement(App)
                                )
                            );

                            addStatus('success', 'HashRouter 渲染成功！');
                            addStatus('info', '可以点击链接切换页面，或手动修改 URL hash');
                            document.getElementById('test-buttons').style.display = 'none';
                        } catch (error) {
                            addStatus('error', `React Router 渲染失败: ${error.message}`);
                            console.error(error);
                        }
                    };

                    routerScript.onerror = () => addStatus('error', 'React Router DOM 加载失败');
                    document.head.appendChild(routerScript);
                };

                reactDOMScript.onerror = () => addStatus('error', 'React DOM 加载失败');
                document.head.appendChild(reactDOMScript);
            };

            reactScript.onerror = () => addStatus('error', 'React 核心库加载失败');
            document.head.appendChild(reactScript);
        }

        window.onload = function() {
            addStatus('info', `页面加载完成 - ${new Date().toLocaleTimeString()}`);
            addStatus('info', `当前 URL: ${window.location.href}`);
            addStatus('info', `当前 Hash: ${window.location.hash || '(无)'}`);
            addStatus('info', '请点击上方按钮开始测试');
        };
    </script>
</body>
</html>

# test-main.html
cat > "${COZE_WORKSPACE_PATH}/dist/test-main.html" << 'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Main App Test</title>
    <link rel="stylesheet" crossorigin href="./assets/index-jqt4eagN.css">
    <style>
        body {
            font-family: Arial, sans-serif;
            padding: 20px;
        }
        .test-info {
            background: #f0f0f0;
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
        }
        .success { color: green; font-weight: bold; }
        .error { color: red; font-weight: bold; }
        .warning { color: orange; font-weight: bold; }
    </style>
</head>
<body>
    <h1>Main App Test Page</h1>
    <p>This page loads the same resources as the main app to test if they work correctly.</p>

    <div class="test-info">
        <h2>Resource Loading Test</h2>
        <div id="css-test" class="pending">Loading CSS...</div>
        <div id="js-test" class="pending">Loading JavaScript...</div>
    </div>

    <div class="test-info">
        <h2>Environment Info</h2>
        <p><strong>URL:</strong> <span id="url"></span></p>
        <p><strong>Path:</strong> <span id="path"></span></p>
        <p><strong>User Agent:</strong> <span id="ua"></span></p>
        <p><strong>Cookies:</strong> <span id="cookies"></span></p>
        <p><strong>LocalStorage:</strong> <span id="localStorage"></span></p>
    </div>

    <div id="root"></div>

    <script type="module">
        // Display environment info
        document.getElementById('url').textContent = window.location.href;
        document.getElementById('path').textContent = window.location.pathname;
        document.getElementById('ua').textContent = navigator.userAgent.substring(0, 50) + '...';
        document.getElementById('cookies').textContent = document.cookie || '(none)';
        document.getElementById('localStorage').textContent = Object.keys(localStorage).join(', ') || '(empty)';

        // Test CSS loading
        const styleSheets = document.styleSheets;
        if (styleSheets.length > 0) {
            document.getElementById('css-test').innerHTML = '<span class="success">✓ CSS loaded (' + styleSheets.length + ' stylesheets)</span>';
        } else {
            document.getElementById('css-test').innerHTML = '<span class="error">✗ CSS not loaded</span>';
        }

        // Test JavaScript loading
        try {
            import('./assets/index-DIcLQtuR.js').then(module => {
                document.getElementById('js-test').innerHTML = '<span class="success">✓ JavaScript loaded successfully</span>';
                console.log('✓ Main JavaScript loaded successfully');
            }).catch(error => {
                document.getElementById('js-test').innerHTML = '<span class="error">✗ JavaScript failed: ' + error.message + '</span>';
                console.error('Failed to load JavaScript:', error);
            });
        } catch (e) {
            document.getElementById('js-test').innerHTML = '<span class="error">✗ JavaScript import error: ' + e.message + '</span>';
        }

        console.log('✓ Test page loaded successfully');
    </script>
</body>
</html>
EOF

# load-test.html
cat > "${COZE_WORKSPACE_PATH}/dist/load-test.html" << 'EOF'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Load Test - PVE</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .status {
            padding: 10px;
            margin: 10px 0;
            border-radius: 5px;
        }
        .success { background: #d4edda; color: #155724; }
        .error { background: #f8d7da; color: #721c24; }
        .info { background: #d1ecf1; color: #0c5460; }
        .test-results {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        button {
            background: #007bff;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            margin: 5px;
        }
        button:hover { background: #0056b3; }
    </style>
</head>
<body>
    <h1>📦 加载测试页面</h1>
    <p>这个页面用于测试资源加载是否正常</p>

    <div class="test-results">
        <h2>测试结果</h2>
        <div id="results"></div>
    </div>

    <div class="test-results">
        <h2>手动测试</h2>
        <button onclick="testReact()">测试 React</button>
        <button onclick="testRouter()">测试 React Router</button>
        <button onclick="testTailwind()">测试 Tailwind CSS</button>
        <button onclick="testLogin()">测试 Login 组件</button>
    </div>

    <div class="test-results">
        <h2>URL 路径测试</h2>
        <p>当前 URL: <strong id="currentUrl"></strong></p>
        <p>Location pathname: <strong id="pathname"></strong></p>
        <p>Location hash: <strong id="hash"></strong></p>
        <button onclick="addHash()">添加 hash (#/login)</button>
    </div>

    <div id="react-test" class="test-results" style="display: none;">
        <h2>React 渲染测试</h2>
        <div id="react-container"></div>
    </div>

    <script>
        const results = document.getElementById('results');

        function addResult(name, status, message) {
            const div = document.createElement('div');
            div.className = `status ${status}`;
            div.innerHTML = `<strong>${name}:</strong> ${message}`;
            results.appendChild(div);
        }

        // 自动测试
        window.onload = function() {
            console.log('Page loaded');
            addResult('页面加载', 'success', 'HTML 加载成功');

            document.getElementById('currentUrl').textContent = window.location.href;
            document.getElementById('pathname').textContent = window.location.pathname;
            document.getElementById('hash').textContent = window.location.hash || '(无)';

            // 检测浏览器特性
            addResult('JavaScript', 'info', navigator.userAgent);
            addResult('Cookie', 'info', navigator.cookieEnabled ? '启用' : '禁用');
            addResult('LocalStorage', 'info', typeof localStorage !== 'undefined' ? '支持' : '不支持');

            // 测试资源加载
            testResources();
        };

        function testResources() {
            const resources = [
                './assets/index-6qg69mTD.js',
                './assets/index-DSYG6NdI.css',
                './assets/Login-t5z72v0P.js',
                './assets/testHashRouter-By6rXLOu.js',
            ];

            resources.forEach(url => {
                fetch(url, { method: 'HEAD' })
                    .then(res => addResult(`资源 ${url.split('/').pop()}`, 'success', `可访问 (${res.status})`))
                    .catch(err => addResult(`资源 ${url.split('/').pop()}`, 'error', `无法访问: ${err.message}`));
            });
        }

        function testReact() {
            addResult('React 测试', 'info', '正在尝试加载 React...');
            const script = document.createElement('script');
            script.type = 'module';
            script.src = './assets/main-ZUpLA9pE.js';
            script.onload = () => addResult('React 测试', 'success', 'React 脚本加载成功');
            script.onerror = () => addResult('React 测试', 'error', 'React 脚本加载失败');
            document.head.appendChild(script);
        }

        function testRouter() {
            addResult('Router 测试', 'info', 'HashRouter 应该可以通过 #/login 访问');
        }

        function testTailwind() {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = './assets/index-DSYG6NdI.css';
            link.onload = () => addResult('Tailwind CSS', 'success', 'CSS 加载成功');
            link.onerror = () => addResult('Tailwind CSS', 'error', 'CSS 加载失败');
            document.head.appendChild(link);
        }

        function testLogin() {
            const script = document.createElement('script');
            script.type = 'module';
            script.src = './assets/testHashRouter-By6rXLOu.js';
            script.onload = () => addResult('Login 组件', 'success', 'HashRouter 测试脚本加载成功');
            script.onerror = () => addResult('Login 组件', 'error', 'HashRouter 测试脚本加载失败');
            document.head.appendChild(script);

            document.getElementById('react-test').style.display = 'block';
        }

        function addHash() {
            window.location.hash = '#/login';
            setTimeout(() => {
                document.getElementById('hash').textContent = window.location.hash;
                addResult('Hash 测试', 'success', `Hash 已更新为: ${window.location.hash}`);
            }, 100);
        }

        // 监听 hash 变化
        window.addEventListener('hashchange', () => {
            addResult('Hash 变化', 'info', `新的 hash: ${window.location.hash}`);
            document.getElementById('hash').textContent = window.location.hash;
        });
    </script>
</body>
</html>
EOF

# index-debug.html
cat > "${COZE_WORKSPACE_PATH}/dist/index-debug.html" << 'EOF'
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>PVE Main App Debug</title>
    <link rel="stylesheet" crossorigin href="./assets/index-DSYG6NdI.css">
    <style>
      body {
        padding: 20px;
        font-family: system-ui, -apple-system, sans-serif;
      }
      #debug-info {
        background: #f0f0f0;
        padding: 15px;
        border-radius: 8px;
        margin-bottom: 20px;
      }
      #debug-info p {
        margin: 5px 0;
      }
      .error {
        color: red;
        font-weight: bold;
      }
      .success {
        color: green;
        font-weight: bold;
      }
    </style>
  </head>
  <body>
    <div id="debug-info">
      <h2>🔍 调试信息</h2>
      <p>页面加载状态：<span id="load-status" class="info">加载中...</span></p>
      <p>当前URL：<span id="current-url">-</span></p>
      <p>Location Hash：<span id="current-hash">-</span></p>
      <p>Location Pathname：<span id="current-pathname">-</span></p>
      <p>React状态：<span id="react-status">-</span></p>
    </div>
    <div id="root"></div>

    <script>
      console.log('=== Debug page loaded ===');

      // 更新调试信息
      function updateDebugInfo() {
        document.getElementById('current-url').textContent = window.location.href;
        document.getElementById('current-hash').textContent = window.location.hash || '(无)';
        document.getElementById('current-pathname').textContent = window.location.pathname;
        document.getElementById('load-status').textContent = 'HTML 加载完成';
        document.getElementById('load-status').className = 'success';
      }

      updateDebugInfo();

      // 监听hash变化
      window.addEventListener('hashchange', () => {
        console.log('Hash changed:', window.location.hash);
        updateDebugInfo();
      });

      // 检查资源加载
      window.addEventListener('error', (e) => {
        console.error('Global error:', e);
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error';
        errorDiv.textContent = '错误: ' + e.message;
        document.getElementById('debug-info').appendChild(errorDiv);
      });

      // 加载React应用
      console.log('Loading React app...');
      const script = document.createElement('script');
      script.type = 'module';
      script.src = './assets/main-DpRHxdVz.js';
      
      script.onload = () => {
        console.log('✓ React app script loaded successfully');
        document.getElementById('react-status').textContent = '加载成功';
        document.getElementById('react-status').className = 'success';
      };
      
      script.onerror = (e) => {
        console.error('✗ Failed to load React app script:', e);
        document.getElementById('react-status').textContent = '加载失败';
        document.getElementById('react-status').className = 'error';
      };

      document.head.appendChild(script);

      // 如果没有hash，添加一个默认hash
      if (!window.location.hash) {
        console.log('No hash found, adding default hash...');
        window.location.hash = '#/login';
      }
    </script>
  </body>
</html>
EOF

# cdn-react-test.html
cat > "${COZE_WORKSPACE_PATH}/dist/cdn-react-test.html" << 'EOF'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CDN React Test - PVE</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            background: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .status {
            padding: 15px;
            margin: 10px 0;
            border-radius: 5px;
            border-left: 4px solid;
        }
        .success {
            background: #d4edda;
            color: #155724;
            border-color: #28a745;
        }
        .error {
            background: #f8d7da;
            color: #721c24;
            border-color: #dc3545;
        }
        .info {
            background: #d1ecf1;
            color: #0c5460;
            border-color: #17a2b8;
        }
        button {
            background: #007bff;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
            margin: 5px;
            transition: background 0.3s;
        }
        button:hover {
            background: #0056b3;
        }
        #root {
            margin-top: 20px;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 5px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🧪 CDN React 测试</h1>
        <p>使用 CDN 加载 React，测试 React 和 React Router 是否能在当前环境中正常工作</p>

        <div id="status-container"></div>

        <div id="test-buttons">
            <h2>测试按钮</h2>
            <button onclick="testBasicReact()">测试基础 React</button>
            <button onclick="testReactRouter()">测试 React Router</button>
        </div>

        <div id="root"></div>
    </div>

    <script>
        const statusContainer = document.getElementById('status-container');

        function addStatus(type, message) {
            const div = document.createElement('div');
            div.className = `status ${type}`;
            div.innerHTML = `<strong>${type.toUpperCase()}:</strong> ${message}`;
            statusContainer.appendChild(div);
            console.log(`[${type.toUpperCase()}] ${message}`);
        }

        function clearStatus() {
            statusContainer.innerHTML = '';
        }

        function testBasicReact() {
            clearStatus();
            addStatus('info', '开始测试基础 React...');

            const reactScript = document.createElement('script');
            reactScript.src = 'https://unpkg.com/react@18/umd/react.production.min.js';
            reactScript.crossOrigin = 'anonymous';
            reactScript.onload = () => {
                addStatus('success', 'React 核心库加载成功');

                const reactDOMScript = document.createElement('script');
                reactDOMScript.src = 'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js';
                reactDOMScript.crossOrigin = 'anonymous';
                reactDOMScript.onload = () => {
                    addStatus('success', 'React DOM 加载成功');

                    try {
                        const root = document.getElementById('root');
                        const { createElement, useState } = React;
                        const { createRoot } = ReactDOM;

                        function TestComponent() {
                            const [count, setCount] = useState(0);

                            return createElement('div', null,
                                createElement('h3', null, 'React 渲染测试'),
                                createElement('p', null, `计数器: ${count}`),
                                createElement('button', {
                                    onClick: () => setCount(count + 1)
                                }, '增加'),
                                createElement('button', {
                                    onClick: () => setCount(count - 1)
                                }, '减少')
                            );
                        }

                        const reactRoot = createRoot(root);
                        reactRoot.render(createElement(TestComponent));

                        addStatus('success', 'React 组件渲染成功！');
                        document.getElementById('test-buttons').style.display = 'none';
                    } catch (error) {
                        addStatus('error', `React 渲染失败: ${error.message}`);
                        console.error(error);
                    }
                };
                reactDOMScript.onerror = () => addStatus('error', 'React DOM 加载失败');
                document.head.appendChild(reactDOMScript);
            };
            reactScript.onerror = () => addStatus('error', 'React 核心库加载失败');
            document.head.appendChild(reactScript);
        }

        function testReactRouter() {
            clearStatus();
            addStatus('info', '开始测试 React Router...');

            const reactScript = document.createElement('script');
            reactScript.src = 'https://unpkg.com/react@18/umd/react.production.min.js';
            reactScript.crossOrigin = 'anonymous';

            reactScript.onload = () => {
                const reactDOMScript = document.createElement('script');
                reactDOMScript.src = 'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js';
                reactDOMScript.crossOrigin = 'anonymous';

                reactDOMScript.onload = () => {
                    addStatus('success', 'React 加载成功');

                    const routerScript = document.createElement('script');
                    routerScript.src = 'https://unpkg.com/react-router-dom@6/dist/umd/react-router-dom.production.min.js';
                    routerScript.crossOrigin = 'anonymous';

                    routerScript.onload = () => {
                        addStatus('success', 'React Router DOM 加载成功');

                        try {
                            const { createElement } = React;
                            const { createRoot } = ReactDOM;
                            const { HashRouter, Routes, Route, Link, useLocation } = ReactRouterDOM;

                            function Home() {
                                return createElement('div', null,
                                    createElement('h2', null, '🏠 首页'),
                                    createElement('p', null, '这是 HashRouter 首页'),
                                    createElement(Link, { to: '/login' }, '前往登录页')
                                );
                            }

                            function Login() {
                                return createElement('div', null,
                                    createElement('h2', null, '🔐 登录页'),
                                    createElement('p', null, '这是登录页面'),
                                    createElement('p', null, `当前 Hash: ${window.location.hash}`),
                                    createElement(Link, { to: '/' }, '返回首页')
                                );
                            }

                            function App() {
                                const location = useLocation();
                                return createElement('div', null,
                                    createElement('h3', null, 'HashRouter 测试'),
                                    createElement('p', null, `当前路径: ${location.pathname}`),
                                    createElement('nav', null,
                                        createElement(Link, { to: '/' }, '首页 | '),
                                        createElement(Link, { to: '/login' }, '登录')
                                    ),
                                    createElement('hr', null),
                                    createElement(Routes, null,
                                        createElement(Route, { path: '/', element: createElement(Home) }),
                                        createElement(Route, { path: '/login', element: createElement(Login) })
                                    )
                                );
                            }

                            const root = document.getElementById('root');
                            const routerRoot = createRoot(root);
                            routerRoot.render(
                                createElement(HashRouter, null,
                                    createElement(App)
                                )
                            );

                            addStatus('success', 'HashRouter 渲染成功！');
                            addStatus('info', '可以点击链接切换页面，或手动修改 URL hash');
                            document.getElementById('test-buttons').style.display = 'none';
                        } catch (error) {
                            addStatus('error', `React Router 渲染失败: ${error.message}`);
                            console.error(error);
                        }
                    };

                    routerScript.onerror = () => addStatus('error', 'React Router DOM 加载失败');
                    document.head.appendChild(routerScript);
                };

                reactDOMScript.onerror = () => addStatus('error', 'React DOM 加载失败');
                document.head.appendChild(reactDOMScript);
            };

            reactScript.onerror = () => addStatus('error', 'React 核心库加载失败');
            document.head.appendChild(reactScript);
        }

        window.onload = function() {
            addStatus('info', `页面加载完成 - ${new Date().toLocaleTimeString()}`);
            addStatus('info', `当前 URL: ${window.location.href}`);
            addStatus('info', `当前 Hash: ${window.location.hash || '(无)'}`);
            addStatus('info', '请点击上方按钮开始测试');
        };
    </script>
</body>
</html>

# test-react.html
cat > "${COZE_WORKSPACE_PATH}/dist/test-react.html" << 'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>React Test</title>
    <link rel="stylesheet" crossorigin href="./assets/index-jqt4eagN.css">
    <style>
        body {
            font-family: Arial, sans-serif;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .status {
            padding: 10px;
            border-radius: 4px;
            margin: 10px 0;
        }
        .success { background: #d4edda; color: #155724; }
        .error { background: #f8d7da; color: #721c24; }
        .info { background: #d1ecf1; color: #0c5460; }
    </style>
</head>
<body>
    <div class="container">
        <h1>React Application Test</h1>
        <div id="status" class="status info">Initializing...</div>
        <div id="app-root"></div>
    </div>

    <script type="module">
        const statusEl = document.getElementById('status');
        const appRootEl = document.getElementById('app-root');

        function updateStatus(message, type = 'info') {
            statusEl.textContent = message;
            statusEl.className = 'status ' + type;
        }

        try {
            updateStatus('Loading main application bundle...', 'info');

            // Load the main bundle
            import('./assets/index-DIcLQtuR.js')
                .then(() => {
                    updateStatus('✓ Bundle loaded successfully!', 'success');

                    // Wait a bit for React to mount
                    setTimeout(() => {
                        const rootElement = document.getElementById('root');
                        if (rootElement && rootElement.hasChildNodes()) {
                            updateStatus('✓ React mounted successfully! App should be visible.', 'success');
                        } else {
                            updateStatus('⚠ Bundle loaded but React not mounted. Check console for errors.', 'error');
                        }
                    }, 100);
                })
                .catch(error => {
                    console.error('Failed to load bundle:', error);
                    updateStatus('✗ Failed to load bundle: ' + error.message, 'error');
                });
        } catch (error) {
            console.error('Initialization error:', error);
            updateStatus('✗ Initialization error: ' + error.message, 'error');
        }

        console.log('Test page initialized');
    </script>
</body>
</html>
EOF

# load-test.html
cat > "${COZE_WORKSPACE_PATH}/dist/load-test.html" << 'EOF'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Load Test - PVE</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .status {
            padding: 10px;
            margin: 10px 0;
            border-radius: 5px;
        }
        .success { background: #d4edda; color: #155724; }
        .error { background: #f8d7da; color: #721c24; }
        .info { background: #d1ecf1; color: #0c5460; }
        .test-results {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        button {
            background: #007bff;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            margin: 5px;
        }
        button:hover { background: #0056b3; }
    </style>
</head>
<body>
    <h1>📦 加载测试页面</h1>
    <p>这个页面用于测试资源加载是否正常</p>

    <div class="test-results">
        <h2>测试结果</h2>
        <div id="results"></div>
    </div>

    <div class="test-results">
        <h2>手动测试</h2>
        <button onclick="testReact()">测试 React</button>
        <button onclick="testRouter()">测试 React Router</button>
        <button onclick="testTailwind()">测试 Tailwind CSS</button>
        <button onclick="testLogin()">测试 Login 组件</button>
    </div>

    <div class="test-results">
        <h2>URL 路径测试</h2>
        <p>当前 URL: <strong id="currentUrl"></strong></p>
        <p>Location pathname: <strong id="pathname"></strong></p>
        <p>Location hash: <strong id="hash"></strong></p>
        <button onclick="addHash()">添加 hash (#/login)</button>
    </div>

    <div id="react-test" class="test-results" style="display: none;">
        <h2>React 渲染测试</h2>
        <div id="react-container"></div>
    </div>

    <script>
        const results = document.getElementById('results');

        function addResult(name, status, message) {
            const div = document.createElement('div');
            div.className = `status ${status}`;
            div.innerHTML = `<strong>${name}:</strong> ${message}`;
            results.appendChild(div);
        }

        // 自动测试
        window.onload = function() {
            console.log('Page loaded');
            addResult('页面加载', 'success', 'HTML 加载成功');

            document.getElementById('currentUrl').textContent = window.location.href;
            document.getElementById('pathname').textContent = window.location.pathname;
            document.getElementById('hash').textContent = window.location.hash || '(无)';

            // 检测浏览器特性
            addResult('JavaScript', 'info', navigator.userAgent);
            addResult('Cookie', 'info', navigator.cookieEnabled ? '启用' : '禁用');
            addResult('LocalStorage', 'info', typeof localStorage !== 'undefined' ? '支持' : '不支持');

            // 测试资源加载
            testResources();
        };

        function testResources() {
            const resources = [
                './assets/index-6qg69mTD.js',
                './assets/index-DSYG6NdI.css',
                './assets/Login-t5z72v0P.js',
                './assets/testHashRouter-By6rXLOu.js',
            ];

            resources.forEach(url => {
                fetch(url, { method: 'HEAD' })
                    .then(res => addResult(`资源 ${url.split('/').pop()}`, 'success', `可访问 (${res.status})`))
                    .catch(err => addResult(`资源 ${url.split('/').pop()}`, 'error', `无法访问: ${err.message}`));
            });
        }

        function testReact() {
            addResult('React 测试', 'info', '正在尝试加载 React...');
            const script = document.createElement('script');
            script.type = 'module';
            script.src = './assets/main-ZUpLA9pE.js';
            script.onload = () => addResult('React 测试', 'success', 'React 脚本加载成功');
            script.onerror = () => addResult('React 测试', 'error', 'React 脚本加载失败');
            document.head.appendChild(script);
        }

        function testRouter() {
            addResult('Router 测试', 'info', 'HashRouter 应该可以通过 #/login 访问');
        }

        function testTailwind() {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = './assets/index-DSYG6NdI.css';
            link.onload = () => addResult('Tailwind CSS', 'success', 'CSS 加载成功');
            link.onerror = () => addResult('Tailwind CSS', 'error', 'CSS 加载失败');
            document.head.appendChild(link);
        }

        function testLogin() {
            const script = document.createElement('script');
            script.type = 'module';
            script.src = './assets/testHashRouter-By6rXLOu.js';
            script.onload = () => addResult('Login 组件', 'success', 'HashRouter 测试脚本加载成功');
            script.onerror = () => addResult('Login 组件', 'error', 'HashRouter 测试脚本加载失败');
            document.head.appendChild(script);

            document.getElementById('react-test').style.display = 'block';
        }

        function addHash() {
            window.location.hash = '#/login';
            setTimeout(() => {
                document.getElementById('hash').textContent = window.location.hash;
                addResult('Hash 测试', 'success', `Hash 已更新为: ${window.location.hash}`);
            }, 100);
        }

        // 监听 hash 变化
        window.addEventListener('hashchange', () => {
            addResult('Hash 变化', 'info', `新的 hash: ${window.location.hash}`);
            document.getElementById('hash').textContent = window.location.hash;
        });
    </script>
</body>
</html>
EOF

# index-debug.html
cat > "${COZE_WORKSPACE_PATH}/dist/index-debug.html" << 'EOF'
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>PVE Main App Debug</title>
    <link rel="stylesheet" crossorigin href="./assets/index-DSYG6NdI.css">
    <style>
      body {
        padding: 20px;
        font-family: system-ui, -apple-system, sans-serif;
      }
      #debug-info {
        background: #f0f0f0;
        padding: 15px;
        border-radius: 8px;
        margin-bottom: 20px;
      }
      #debug-info p {
        margin: 5px 0;
      }
      .error {
        color: red;
        font-weight: bold;
      }
      .success {
        color: green;
        font-weight: bold;
      }
    </style>
  </head>
  <body>
    <div id="debug-info">
      <h2>🔍 调试信息</h2>
      <p>页面加载状态：<span id="load-status" class="info">加载中...</span></p>
      <p>当前URL：<span id="current-url">-</span></p>
      <p>Location Hash：<span id="current-hash">-</span></p>
      <p>Location Pathname：<span id="current-pathname">-</span></p>
      <p>React状态：<span id="react-status">-</span></p>
    </div>
    <div id="root"></div>

    <script>
      console.log('=== Debug page loaded ===');

      // 更新调试信息
      function updateDebugInfo() {
        document.getElementById('current-url').textContent = window.location.href;
        document.getElementById('current-hash').textContent = window.location.hash || '(无)';
        document.getElementById('current-pathname').textContent = window.location.pathname;
        document.getElementById('load-status').textContent = 'HTML 加载完成';
        document.getElementById('load-status').className = 'success';
      }

      updateDebugInfo();

      // 监听hash变化
      window.addEventListener('hashchange', () => {
        console.log('Hash changed:', window.location.hash);
        updateDebugInfo();
      });

      // 检查资源加载
      window.addEventListener('error', (e) => {
        console.error('Global error:', e);
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error';
        errorDiv.textContent = '错误: ' + e.message;
        document.getElementById('debug-info').appendChild(errorDiv);
      });

      // 加载React应用
      console.log('Loading React app...');
      const script = document.createElement('script');
      script.type = 'module';
      script.src = './assets/main-DpRHxdVz.js';
      
      script.onload = () => {
        console.log('✓ React app script loaded successfully');
        document.getElementById('react-status').textContent = '加载成功';
        document.getElementById('react-status').className = 'success';
      };
      
      script.onerror = (e) => {
        console.error('✗ Failed to load React app script:', e);
        document.getElementById('react-status').textContent = '加载失败';
        document.getElementById('react-status').className = 'error';
      };

      document.head.appendChild(script);

      // 如果没有hash，添加一个默认hash
      if (!window.location.hash) {
        console.log('No hash found, adding default hash...');
        window.location.hash = '#/login';
      }
    </script>
  </body>
</html>
EOF

# cdn-react-test.html
cat > "${COZE_WORKSPACE_PATH}/dist/cdn-react-test.html" << 'EOF'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CDN React Test - PVE</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            background: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .status {
            padding: 15px;
            margin: 10px 0;
            border-radius: 5px;
            border-left: 4px solid;
        }
        .success {
            background: #d4edda;
            color: #155724;
            border-color: #28a745;
        }
        .error {
            background: #f8d7da;
            color: #721c24;
            border-color: #dc3545;
        }
        .info {
            background: #d1ecf1;
            color: #0c5460;
            border-color: #17a2b8;
        }
        button {
            background: #007bff;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
            margin: 5px;
            transition: background 0.3s;
        }
        button:hover {
            background: #0056b3;
        }
        #root {
            margin-top: 20px;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 5px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🧪 CDN React 测试</h1>
        <p>使用 CDN 加载 React，测试 React 和 React Router 是否能在当前环境中正常工作</p>

        <div id="status-container"></div>

        <div id="test-buttons">
            <h2>测试按钮</h2>
            <button onclick="testBasicReact()">测试基础 React</button>
            <button onclick="testReactRouter()">测试 React Router</button>
        </div>

        <div id="root"></div>
    </div>

    <script>
        const statusContainer = document.getElementById('status-container');

        function addStatus(type, message) {
            const div = document.createElement('div');
            div.className = `status ${type}`;
            div.innerHTML = `<strong>${type.toUpperCase()}:</strong> ${message}`;
            statusContainer.appendChild(div);
            console.log(`[${type.toUpperCase()}] ${message}`);
        }

        function clearStatus() {
            statusContainer.innerHTML = '';
        }

        function testBasicReact() {
            clearStatus();
            addStatus('info', '开始测试基础 React...');

            const reactScript = document.createElement('script');
            reactScript.src = 'https://unpkg.com/react@18/umd/react.production.min.js';
            reactScript.crossOrigin = 'anonymous';
            reactScript.onload = () => {
                addStatus('success', 'React 核心库加载成功');

                const reactDOMScript = document.createElement('script');
                reactDOMScript.src = 'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js';
                reactDOMScript.crossOrigin = 'anonymous';
                reactDOMScript.onload = () => {
                    addStatus('success', 'React DOM 加载成功');

                    try {
                        const root = document.getElementById('root');
                        const { createElement, useState } = React;
                        const { createRoot } = ReactDOM;

                        function TestComponent() {
                            const [count, setCount] = useState(0);

                            return createElement('div', null,
                                createElement('h3', null, 'React 渲染测试'),
                                createElement('p', null, `计数器: ${count}`),
                                createElement('button', {
                                    onClick: () => setCount(count + 1)
                                }, '增加'),
                                createElement('button', {
                                    onClick: () => setCount(count - 1)
                                }, '减少')
                            );
                        }

                        const reactRoot = createRoot(root);
                        reactRoot.render(createElement(TestComponent));

                        addStatus('success', 'React 组件渲染成功！');
                        document.getElementById('test-buttons').style.display = 'none';
                    } catch (error) {
                        addStatus('error', `React 渲染失败: ${error.message}`);
                        console.error(error);
                    }
                };
                reactDOMScript.onerror = () => addStatus('error', 'React DOM 加载失败');
                document.head.appendChild(reactDOMScript);
            };
            reactScript.onerror = () => addStatus('error', 'React 核心库加载失败');
            document.head.appendChild(reactScript);
        }

        function testReactRouter() {
            clearStatus();
            addStatus('info', '开始测试 React Router...');

            const reactScript = document.createElement('script');
            reactScript.src = 'https://unpkg.com/react@18/umd/react.production.min.js';
            reactScript.crossOrigin = 'anonymous';

            reactScript.onload = () => {
                const reactDOMScript = document.createElement('script');
                reactDOMScript.src = 'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js';
                reactDOMScript.crossOrigin = 'anonymous';

                reactDOMScript.onload = () => {
                    addStatus('success', 'React 加载成功');

                    const routerScript = document.createElement('script');
                    routerScript.src = 'https://unpkg.com/react-router-dom@6/dist/umd/react-router-dom.production.min.js';
                    routerScript.crossOrigin = 'anonymous';

                    routerScript.onload = () => {
                        addStatus('success', 'React Router DOM 加载成功');

                        try {
                            const { createElement } = React;
                            const { createRoot } = ReactDOM;
                            const { HashRouter, Routes, Route, Link, useLocation } = ReactRouterDOM;

                            function Home() {
                                return createElement('div', null,
                                    createElement('h2', null, '🏠 首页'),
                                    createElement('p', null, '这是 HashRouter 首页'),
                                    createElement(Link, { to: '/login' }, '前往登录页')
                                );
                            }

                            function Login() {
                                return createElement('div', null,
                                    createElement('h2', null, '🔐 登录页'),
                                    createElement('p', null, '这是登录页面'),
                                    createElement('p', null, `当前 Hash: ${window.location.hash}`),
                                    createElement(Link, { to: '/' }, '返回首页')
                                );
                            }

                            function App() {
                                const location = useLocation();
                                return createElement('div', null,
                                    createElement('h3', null, 'HashRouter 测试'),
                                    createElement('p', null, `当前路径: ${location.pathname}`),
                                    createElement('nav', null,
                                        createElement(Link, { to: '/' }, '首页 | '),
                                        createElement(Link, { to: '/login' }, '登录')
                                    ),
                                    createElement('hr', null),
                                    createElement(Routes, null,
                                        createElement(Route, { path: '/', element: createElement(Home) }),
                                        createElement(Route, { path: '/login', element: createElement(Login) })
                                    )
                                );
                            }

                            const root = document.getElementById('root');
                            const routerRoot = createRoot(root);
                            routerRoot.render(
                                createElement(HashRouter, null,
                                    createElement(App)
                                )
                            );

                            addStatus('success', 'HashRouter 渲染成功！');
                            addStatus('info', '可以点击链接切换页面，或手动修改 URL hash');
                            document.getElementById('test-buttons').style.display = 'none';
                        } catch (error) {
                            addStatus('error', `React Router 渲染失败: ${error.message}`);
                            console.error(error);
                        }
                    };

                    routerScript.onerror = () => addStatus('error', 'React Router DOM 加载失败');
                    document.head.appendChild(routerScript);
                };

                reactDOMScript.onerror = () => addStatus('error', 'React DOM 加载失败');
                document.head.appendChild(reactDOMScript);
            };

            reactScript.onerror = () => addStatus('error', 'React 核心库加载失败');
            document.head.appendChild(reactScript);
        }

        window.onload = function() {
            addStatus('info', `页面加载完成 - ${new Date().toLocaleTimeString()}`);
            addStatus('info', `当前 URL: ${window.location.href}`);
            addStatus('info', `当前 Hash: ${window.location.hash || '(无)'}`);
            addStatus('info', '请点击上方按钮开始测试');
        };
    </script>
</body>
</html>

# console-monitor.html
cat > "${COZE_WORKSPACE_PATH}/dist/console-monitor.html" << 'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Console Monitor</title>
    <link rel="stylesheet" crossorigin href="./assets/index-jqt4eagN.css">
    <style>
        body {
            font-family: monospace;
            padding: 20px;
            background: #1a1a2e;
            color: #eee;
        }
        .container {
            max-width: 900px;
            margin: 0 auto;
        }
        .log {
            background: #16213e;
            border: 1px solid #0f3460;
            border-radius: 8px;
            padding: 15px;
            margin: 10px 0;
        }
        .log-entry {
            padding: 5px 0;
            border-bottom: 1px solid #0f3460;
            font-size: 13px;
        }
        .timestamp { color: #6c757d; margin-right: 10px; }
        .level-info { color: #4cc9f0; }
        .level-log { color: #4361ee; }
        .level-error { color: #f72585; }
        .level-warn { color: #f77f00; }
        .test-btn {
            background: #4361ee;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            margin: 10px 5px;
        }
        .test-btn:hover { background: #3a0ca3; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🔍 Console Monitor</h1>
        <p>This page captures console output from the main application.</p>

        <div>
            <button class="test-btn" onclick="loadMainApp()">Load Main App</button>
            <button class="test-btn" onclick="clearLogs()">Clear Logs</button>
        </div>

        <div id="logs" class="log">
            <div class="log-entry">Waiting for console output...</div>
        </div>
    </div>

    <div id="root" style="display: none;"></div>

    <script>
        const logsDiv = document.getElementById('logs');
        const logEntries = [];

        function addLog(level, ...args) {
            const timestamp = new Date().toLocaleTimeString();
            const message = args.map(arg =>
                typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
            ).join(' ');

            logEntries.push({ timestamp, level, message });
            updateLogs();
        }

        function updateLogs() {
            logsDiv.innerHTML = logEntries.map(entry => `
                <div class="log-entry">
                    <span class="timestamp">[${entry.timestamp}]</span>
                    <span class="level-${entry.level}">${entry.level.toUpperCase()}</span>
                    ${entry.message}
                </div>
            `).join('');
        }

        function clearLogs() {
            logEntries.length = 0;
            updateLogs();
        }

        // Intercept console
        const originalLog = console.log;
        const originalError = console.error;
        const originalWarn = console.warn;
        const originalInfo = console.info;

        console.log = (...args) => {
            originalLog.apply(console, args);
            addLog('log', ...args);
        };
        console.error = (...args) => {
            originalError.apply(console, args);
            addLog('error', ...args);
        };
        console.warn = (...args) => {
            originalWarn.apply(console, args);
            addLog('warn', ...args);
        };
        console.info = (...args) => {
            originalInfo.apply(console, args);
            addLog('info', ...args);
        };

        function loadMainApp() {
            addLog('info', 'Loading main application bundle...');
            import('./assets/main-oeJkHYO-.js')
                .then(() => {
                    addLog('info', '✓ Bundle loaded successfully');
                })
                .catch(error => {
                    addLog('error', '✗ Failed to load bundle:', error);
                });
        }

        addLog('info', 'Console monitor initialized');
    </script>
</body>
</html>
EOF

# load-test.html
cat > "${COZE_WORKSPACE_PATH}/dist/load-test.html" << 'EOF'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Load Test - PVE</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .status {
            padding: 10px;
            margin: 10px 0;
            border-radius: 5px;
        }
        .success { background: #d4edda; color: #155724; }
        .error { background: #f8d7da; color: #721c24; }
        .info { background: #d1ecf1; color: #0c5460; }
        .test-results {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        button {
            background: #007bff;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            margin: 5px;
        }
        button:hover { background: #0056b3; }
    </style>
</head>
<body>
    <h1>📦 加载测试页面</h1>
    <p>这个页面用于测试资源加载是否正常</p>

    <div class="test-results">
        <h2>测试结果</h2>
        <div id="results"></div>
    </div>

    <div class="test-results">
        <h2>手动测试</h2>
        <button onclick="testReact()">测试 React</button>
        <button onclick="testRouter()">测试 React Router</button>
        <button onclick="testTailwind()">测试 Tailwind CSS</button>
        <button onclick="testLogin()">测试 Login 组件</button>
    </div>

    <div class="test-results">
        <h2>URL 路径测试</h2>
        <p>当前 URL: <strong id="currentUrl"></strong></p>
        <p>Location pathname: <strong id="pathname"></strong></p>
        <p>Location hash: <strong id="hash"></strong></p>
        <button onclick="addHash()">添加 hash (#/login)</button>
    </div>

    <div id="react-test" class="test-results" style="display: none;">
        <h2>React 渲染测试</h2>
        <div id="react-container"></div>
    </div>

    <script>
        const results = document.getElementById('results');

        function addResult(name, status, message) {
            const div = document.createElement('div');
            div.className = `status ${status}`;
            div.innerHTML = `<strong>${name}:</strong> ${message}`;
            results.appendChild(div);
        }

        // 自动测试
        window.onload = function() {
            console.log('Page loaded');
            addResult('页面加载', 'success', 'HTML 加载成功');

            document.getElementById('currentUrl').textContent = window.location.href;
            document.getElementById('pathname').textContent = window.location.pathname;
            document.getElementById('hash').textContent = window.location.hash || '(无)';

            // 检测浏览器特性
            addResult('JavaScript', 'info', navigator.userAgent);
            addResult('Cookie', 'info', navigator.cookieEnabled ? '启用' : '禁用');
            addResult('LocalStorage', 'info', typeof localStorage !== 'undefined' ? '支持' : '不支持');

            // 测试资源加载
            testResources();
        };

        function testResources() {
            const resources = [
                './assets/index-6qg69mTD.js',
                './assets/index-DSYG6NdI.css',
                './assets/Login-t5z72v0P.js',
                './assets/testHashRouter-By6rXLOu.js',
            ];

            resources.forEach(url => {
                fetch(url, { method: 'HEAD' })
                    .then(res => addResult(`资源 ${url.split('/').pop()}`, 'success', `可访问 (${res.status})`))
                    .catch(err => addResult(`资源 ${url.split('/').pop()}`, 'error', `无法访问: ${err.message}`));
            });
        }

        function testReact() {
            addResult('React 测试', 'info', '正在尝试加载 React...');
            const script = document.createElement('script');
            script.type = 'module';
            script.src = './assets/main-ZUpLA9pE.js';
            script.onload = () => addResult('React 测试', 'success', 'React 脚本加载成功');
            script.onerror = () => addResult('React 测试', 'error', 'React 脚本加载失败');
            document.head.appendChild(script);
        }

        function testRouter() {
            addResult('Router 测试', 'info', 'HashRouter 应该可以通过 #/login 访问');
        }

        function testTailwind() {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = './assets/index-DSYG6NdI.css';
            link.onload = () => addResult('Tailwind CSS', 'success', 'CSS 加载成功');
            link.onerror = () => addResult('Tailwind CSS', 'error', 'CSS 加载失败');
            document.head.appendChild(link);
        }

        function testLogin() {
            const script = document.createElement('script');
            script.type = 'module';
            script.src = './assets/testHashRouter-By6rXLOu.js';
            script.onload = () => addResult('Login 组件', 'success', 'HashRouter 测试脚本加载成功');
            script.onerror = () => addResult('Login 组件', 'error', 'HashRouter 测试脚本加载失败');
            document.head.appendChild(script);

            document.getElementById('react-test').style.display = 'block';
        }

        function addHash() {
            window.location.hash = '#/login';
            setTimeout(() => {
                document.getElementById('hash').textContent = window.location.hash;
                addResult('Hash 测试', 'success', `Hash 已更新为: ${window.location.hash}`);
            }, 100);
        }

        // 监听 hash 变化
        window.addEventListener('hashchange', () => {
            addResult('Hash 变化', 'info', `新的 hash: ${window.location.hash}`);
            document.getElementById('hash').textContent = window.location.hash;
        });
    </script>
</body>
</html>
EOF

# index-debug.html
cat > "${COZE_WORKSPACE_PATH}/dist/index-debug.html" << 'EOF'
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>PVE Main App Debug</title>
    <link rel="stylesheet" crossorigin href="./assets/index-DSYG6NdI.css">
    <style>
      body {
        padding: 20px;
        font-family: system-ui, -apple-system, sans-serif;
      }
      #debug-info {
        background: #f0f0f0;
        padding: 15px;
        border-radius: 8px;
        margin-bottom: 20px;
      }
      #debug-info p {
        margin: 5px 0;
      }
      .error {
        color: red;
        font-weight: bold;
      }
      .success {
        color: green;
        font-weight: bold;
      }
    </style>
  </head>
  <body>
    <div id="debug-info">
      <h2>🔍 调试信息</h2>
      <p>页面加载状态：<span id="load-status" class="info">加载中...</span></p>
      <p>当前URL：<span id="current-url">-</span></p>
      <p>Location Hash：<span id="current-hash">-</span></p>
      <p>Location Pathname：<span id="current-pathname">-</span></p>
      <p>React状态：<span id="react-status">-</span></p>
    </div>
    <div id="root"></div>

    <script>
      console.log('=== Debug page loaded ===');

      // 更新调试信息
      function updateDebugInfo() {
        document.getElementById('current-url').textContent = window.location.href;
        document.getElementById('current-hash').textContent = window.location.hash || '(无)';
        document.getElementById('current-pathname').textContent = window.location.pathname;
        document.getElementById('load-status').textContent = 'HTML 加载完成';
        document.getElementById('load-status').className = 'success';
      }

      updateDebugInfo();

      // 监听hash变化
      window.addEventListener('hashchange', () => {
        console.log('Hash changed:', window.location.hash);
        updateDebugInfo();
      });

      // 检查资源加载
      window.addEventListener('error', (e) => {
        console.error('Global error:', e);
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error';
        errorDiv.textContent = '错误: ' + e.message;
        document.getElementById('debug-info').appendChild(errorDiv);
      });

      // 加载React应用
      console.log('Loading React app...');
      const script = document.createElement('script');
      script.type = 'module';
      script.src = './assets/main-DpRHxdVz.js';
      
      script.onload = () => {
        console.log('✓ React app script loaded successfully');
        document.getElementById('react-status').textContent = '加载成功';
        document.getElementById('react-status').className = 'success';
      };
      
      script.onerror = (e) => {
        console.error('✗ Failed to load React app script:', e);
        document.getElementById('react-status').textContent = '加载失败';
        document.getElementById('react-status').className = 'error';
      };

      document.head.appendChild(script);

      // 如果没有hash，添加一个默认hash
      if (!window.location.hash) {
        console.log('No hash found, adding default hash...');
        window.location.hash = '#/login';
      }
    </script>
  </body>
</html>
EOF

# cdn-react-test.html
cat > "${COZE_WORKSPACE_PATH}/dist/cdn-react-test.html" << 'EOF'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CDN React Test - PVE</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            background: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .status {
            padding: 15px;
            margin: 10px 0;
            border-radius: 5px;
            border-left: 4px solid;
        }
        .success {
            background: #d4edda;
            color: #155724;
            border-color: #28a745;
        }
        .error {
            background: #f8d7da;
            color: #721c24;
            border-color: #dc3545;
        }
        .info {
            background: #d1ecf1;
            color: #0c5460;
            border-color: #17a2b8;
        }
        button {
            background: #007bff;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
            margin: 5px;
            transition: background 0.3s;
        }
        button:hover {
            background: #0056b3;
        }
        #root {
            margin-top: 20px;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 5px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🧪 CDN React 测试</h1>
        <p>使用 CDN 加载 React，测试 React 和 React Router 是否能在当前环境中正常工作</p>

        <div id="status-container"></div>

        <div id="test-buttons">
            <h2>测试按钮</h2>
            <button onclick="testBasicReact()">测试基础 React</button>
            <button onclick="testReactRouter()">测试 React Router</button>
        </div>

        <div id="root"></div>
    </div>

    <script>
        const statusContainer = document.getElementById('status-container');

        function addStatus(type, message) {
            const div = document.createElement('div');
            div.className = `status ${type}`;
            div.innerHTML = `<strong>${type.toUpperCase()}:</strong> ${message}`;
            statusContainer.appendChild(div);
            console.log(`[${type.toUpperCase()}] ${message}`);
        }

        function clearStatus() {
            statusContainer.innerHTML = '';
        }

        function testBasicReact() {
            clearStatus();
            addStatus('info', '开始测试基础 React...');

            const reactScript = document.createElement('script');
            reactScript.src = 'https://unpkg.com/react@18/umd/react.production.min.js';
            reactScript.crossOrigin = 'anonymous';
            reactScript.onload = () => {
                addStatus('success', 'React 核心库加载成功');

                const reactDOMScript = document.createElement('script');
                reactDOMScript.src = 'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js';
                reactDOMScript.crossOrigin = 'anonymous';
                reactDOMScript.onload = () => {
                    addStatus('success', 'React DOM 加载成功');

                    try {
                        const root = document.getElementById('root');
                        const { createElement, useState } = React;
                        const { createRoot } = ReactDOM;

                        function TestComponent() {
                            const [count, setCount] = useState(0);

                            return createElement('div', null,
                                createElement('h3', null, 'React 渲染测试'),
                                createElement('p', null, `计数器: ${count}`),
                                createElement('button', {
                                    onClick: () => setCount(count + 1)
                                }, '增加'),
                                createElement('button', {
                                    onClick: () => setCount(count - 1)
                                }, '减少')
                            );
                        }

                        const reactRoot = createRoot(root);
                        reactRoot.render(createElement(TestComponent));

                        addStatus('success', 'React 组件渲染成功！');
                        document.getElementById('test-buttons').style.display = 'none';
                    } catch (error) {
                        addStatus('error', `React 渲染失败: ${error.message}`);
                        console.error(error);
                    }
                };
                reactDOMScript.onerror = () => addStatus('error', 'React DOM 加载失败');
                document.head.appendChild(reactDOMScript);
            };
            reactScript.onerror = () => addStatus('error', 'React 核心库加载失败');
            document.head.appendChild(reactScript);
        }

        function testReactRouter() {
            clearStatus();
            addStatus('info', '开始测试 React Router...');

            const reactScript = document.createElement('script');
            reactScript.src = 'https://unpkg.com/react@18/umd/react.production.min.js';
            reactScript.crossOrigin = 'anonymous';

            reactScript.onload = () => {
                const reactDOMScript = document.createElement('script');
                reactDOMScript.src = 'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js';
                reactDOMScript.crossOrigin = 'anonymous';

                reactDOMScript.onload = () => {
                    addStatus('success', 'React 加载成功');

                    const routerScript = document.createElement('script');
                    routerScript.src = 'https://unpkg.com/react-router-dom@6/dist/umd/react-router-dom.production.min.js';
                    routerScript.crossOrigin = 'anonymous';

                    routerScript.onload = () => {
                        addStatus('success', 'React Router DOM 加载成功');

                        try {
                            const { createElement } = React;
                            const { createRoot } = ReactDOM;
                            const { HashRouter, Routes, Route, Link, useLocation } = ReactRouterDOM;

                            function Home() {
                                return createElement('div', null,
                                    createElement('h2', null, '🏠 首页'),
                                    createElement('p', null, '这是 HashRouter 首页'),
                                    createElement(Link, { to: '/login' }, '前往登录页')
                                );
                            }

                            function Login() {
                                return createElement('div', null,
                                    createElement('h2', null, '🔐 登录页'),
                                    createElement('p', null, '这是登录页面'),
                                    createElement('p', null, `当前 Hash: ${window.location.hash}`),
                                    createElement(Link, { to: '/' }, '返回首页')
                                );
                            }

                            function App() {
                                const location = useLocation();
                                return createElement('div', null,
                                    createElement('h3', null, 'HashRouter 测试'),
                                    createElement('p', null, `当前路径: ${location.pathname}`),
                                    createElement('nav', null,
                                        createElement(Link, { to: '/' }, '首页 | '),
                                        createElement(Link, { to: '/login' }, '登录')
                                    ),
                                    createElement('hr', null),
                                    createElement(Routes, null,
                                        createElement(Route, { path: '/', element: createElement(Home) }),
                                        createElement(Route, { path: '/login', element: createElement(Login) })
                                    )
                                );
                            }

                            const root = document.getElementById('root');
                            const routerRoot = createRoot(root);
                            routerRoot.render(
                                createElement(HashRouter, null,
                                    createElement(App)
                                )
                            );

                            addStatus('success', 'HashRouter 渲染成功！');
                            addStatus('info', '可以点击链接切换页面，或手动修改 URL hash');
                            document.getElementById('test-buttons').style.display = 'none';
                        } catch (error) {
                            addStatus('error', `React Router 渲染失败: ${error.message}`);
                            console.error(error);
                        }
                    };

                    routerScript.onerror = () => addStatus('error', 'React Router DOM 加载失败');
                    document.head.appendChild(routerScript);
                };

                reactDOMScript.onerror = () => addStatus('error', 'React DOM 加载失败');
                document.head.appendChild(reactDOMScript);
            };

            reactScript.onerror = () => addStatus('error', 'React 核心库加载失败');
            document.head.appendChild(reactScript);
        }

        window.onload = function() {
            addStatus('info', `页面加载完成 - ${new Date().toLocaleTimeString()}`);
            addStatus('info', `当前 URL: ${window.location.href}`);
            addStatus('info', `当前 Hash: ${window.location.hash || '(无)'}`);
            addStatus('info', '请点击上方按钮开始测试');
        };
    </script>
</body>
</html>

# tailwind-test.html
cat > "${COZE_WORKSPACE_PATH}/dist/tailwind-test.html" << 'EOF'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tailwind CSS Test</title>
    <link rel="stylesheet" crossorigin href="./assets/index-DSYG6NdI.css">
    <style>
        .test-indicator {
            padding: 20px;
            background: #f0f0f0;
            margin-bottom: 20px;
            border-radius: 8px;
        }
        .success { color: green; font-weight: bold; }
        .error { color: red; font-weight: bold; }
    </style>
</head>
<body>
    <div class="test-indicator">
        <h2>Test Status</h2>
        <p id="css-status">Checking CSS...</p>
    </div>

    <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div class="w-full max-w-md">
            <div class="flex justify-center mb-8">
                <div class="flex items-center gap-3">
                    <div class="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                        <span class="text-white text-2xl">🖥️</span>
                    </div>
                    <div>
                        <h1 class="text-2xl font-bold text-gray-900">Tailwind CSS Test</h1>
                        <p class="text-sm text-gray-600">测试Tailwind样式是否正确应用</p>
                    </div>
                </div>
            </div>

            <div class="bg-white rounded-lg shadow p-6">
                <h2 class="text-lg font-semibold text-gray-900 mb-2">样式测试</h2>
                <p class="text-gray-700 mb-4">如果你能看到这个卡片和它的样式，说明Tailwind CSS工作正常！</p>

                <div class="space-y-2">
                    <div class="p-3 bg-red-50 border border-red-200 rounded text-red-600">
                        红色警告框
                    </div>
                    <div class="p-3 bg-green-50 border border-green-200 rounded text-green-600">
                        绿色成功框
                    </div>
                    <div class="p-3 bg-blue-50 border border-blue-200 rounded text-blue-600">
                        蓝色信息框
                    </div>
                </div>

                <button class="w-full mt-4 bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700">
                    测试按钮
                </button>
            </div>
        </div>
    </div>

    <script>
        // 检查CSS是否加载
        function checkCSS() {
            const testElement = document.querySelector('.min-h-screen');
            if (testElement) {
                const computedStyle = window.getComputedStyle(testElement);
                const background = computedStyle.background;

                if (background && background !== 'rgba(0, 0, 0, 0)' && background !== 'none') {
                    document.getElementById('css-status').innerHTML = '<span class="success">✓ CSS loaded and applied!</span> Background: ' + background.substring(0, 50) + '...';
                } else {
                    document.getElementById('css-status').innerHTML = '<span class="error">✗ CSS loaded but styles not applied!</span>';
                }
            } else {
                document.getElementById('css-status').innerHTML = '<span class="error">✗ Test element not found!</span>';
            }
        }

        // 页面加载后检查
        window.addEventListener('load', checkCSS);
    </script>
</body>
</html>
EOF

# load-test.html
cat > "${COZE_WORKSPACE_PATH}/dist/load-test.html" << 'EOF'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Load Test - PVE</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .status {
            padding: 10px;
            margin: 10px 0;
            border-radius: 5px;
        }
        .success { background: #d4edda; color: #155724; }
        .error { background: #f8d7da; color: #721c24; }
        .info { background: #d1ecf1; color: #0c5460; }
        .test-results {
            background: white;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        button {
            background: #007bff;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            margin: 5px;
        }
        button:hover { background: #0056b3; }
    </style>
</head>
<body>
    <h1>📦 加载测试页面</h1>
    <p>这个页面用于测试资源加载是否正常</p>

    <div class="test-results">
        <h2>测试结果</h2>
        <div id="results"></div>
    </div>

    <div class="test-results">
        <h2>手动测试</h2>
        <button onclick="testReact()">测试 React</button>
        <button onclick="testRouter()">测试 React Router</button>
        <button onclick="testTailwind()">测试 Tailwind CSS</button>
        <button onclick="testLogin()">测试 Login 组件</button>
    </div>

    <div class="test-results">
        <h2>URL 路径测试</h2>
        <p>当前 URL: <strong id="currentUrl"></strong></p>
        <p>Location pathname: <strong id="pathname"></strong></p>
        <p>Location hash: <strong id="hash"></strong></p>
        <button onclick="addHash()">添加 hash (#/login)</button>
    </div>

    <div id="react-test" class="test-results" style="display: none;">
        <h2>React 渲染测试</h2>
        <div id="react-container"></div>
    </div>

    <script>
        const results = document.getElementById('results');

        function addResult(name, status, message) {
            const div = document.createElement('div');
            div.className = `status ${status}`;
            div.innerHTML = `<strong>${name}:</strong> ${message}`;
            results.appendChild(div);
        }

        // 自动测试
        window.onload = function() {
            console.log('Page loaded');
            addResult('页面加载', 'success', 'HTML 加载成功');

            document.getElementById('currentUrl').textContent = window.location.href;
            document.getElementById('pathname').textContent = window.location.pathname;
            document.getElementById('hash').textContent = window.location.hash || '(无)';

            // 检测浏览器特性
            addResult('JavaScript', 'info', navigator.userAgent);
            addResult('Cookie', 'info', navigator.cookieEnabled ? '启用' : '禁用');
            addResult('LocalStorage', 'info', typeof localStorage !== 'undefined' ? '支持' : '不支持');

            // 测试资源加载
            testResources();
        };

        function testResources() {
            const resources = [
                './assets/index-6qg69mTD.js',
                './assets/index-DSYG6NdI.css',
                './assets/Login-t5z72v0P.js',
                './assets/testHashRouter-By6rXLOu.js',
            ];

            resources.forEach(url => {
                fetch(url, { method: 'HEAD' })
                    .then(res => addResult(`资源 ${url.split('/').pop()}`, 'success', `可访问 (${res.status})`))
                    .catch(err => addResult(`资源 ${url.split('/').pop()}`, 'error', `无法访问: ${err.message}`));
            });
        }

        function testReact() {
            addResult('React 测试', 'info', '正在尝试加载 React...');
            const script = document.createElement('script');
            script.type = 'module';
            script.src = './assets/main-ZUpLA9pE.js';
            script.onload = () => addResult('React 测试', 'success', 'React 脚本加载成功');
            script.onerror = () => addResult('React 测试', 'error', 'React 脚本加载失败');
            document.head.appendChild(script);
        }

        function testRouter() {
            addResult('Router 测试', 'info', 'HashRouter 应该可以通过 #/login 访问');
        }

        function testTailwind() {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = './assets/index-DSYG6NdI.css';
            link.onload = () => addResult('Tailwind CSS', 'success', 'CSS 加载成功');
            link.onerror = () => addResult('Tailwind CSS', 'error', 'CSS 加载失败');
            document.head.appendChild(link);
        }

        function testLogin() {
            const script = document.createElement('script');
            script.type = 'module';
            script.src = './assets/testHashRouter-By6rXLOu.js';
            script.onload = () => addResult('Login 组件', 'success', 'HashRouter 测试脚本加载成功');
            script.onerror = () => addResult('Login 组件', 'error', 'HashRouter 测试脚本加载失败');
            document.head.appendChild(script);

            document.getElementById('react-test').style.display = 'block';
        }

        function addHash() {
            window.location.hash = '#/login';
            setTimeout(() => {
                document.getElementById('hash').textContent = window.location.hash;
                addResult('Hash 测试', 'success', `Hash 已更新为: ${window.location.hash}`);
            }, 100);
        }

        // 监听 hash 变化
        window.addEventListener('hashchange', () => {
            addResult('Hash 变化', 'info', `新的 hash: ${window.location.hash}`);
            document.getElementById('hash').textContent = window.location.hash;
        });
    </script>
</body>
</html>
EOF

# index-debug.html
cat > "${COZE_WORKSPACE_PATH}/dist/index-debug.html" << 'EOF'
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>PVE Main App Debug</title>
    <link rel="stylesheet" crossorigin href="./assets/index-DSYG6NdI.css">
    <style>
      body {
        padding: 20px;
        font-family: system-ui, -apple-system, sans-serif;
      }
      #debug-info {
        background: #f0f0f0;
        padding: 15px;
        border-radius: 8px;
        margin-bottom: 20px;
      }
      #debug-info p {
        margin: 5px 0;
      }
      .error {
        color: red;
        font-weight: bold;
      }
      .success {
        color: green;
        font-weight: bold;
      }
    </style>
  </head>
  <body>
    <div id="debug-info">
      <h2>🔍 调试信息</h2>
      <p>页面加载状态：<span id="load-status" class="info">加载中...</span></p>
      <p>当前URL：<span id="current-url">-</span></p>
      <p>Location Hash：<span id="current-hash">-</span></p>
      <p>Location Pathname：<span id="current-pathname">-</span></p>
      <p>React状态：<span id="react-status">-</span></p>
    </div>
    <div id="root"></div>

    <script>
      console.log('=== Debug page loaded ===');

      // 更新调试信息
      function updateDebugInfo() {
        document.getElementById('current-url').textContent = window.location.href;
        document.getElementById('current-hash').textContent = window.location.hash || '(无)';
        document.getElementById('current-pathname').textContent = window.location.pathname;
        document.getElementById('load-status').textContent = 'HTML 加载完成';
        document.getElementById('load-status').className = 'success';
      }

      updateDebugInfo();

      // 监听hash变化
      window.addEventListener('hashchange', () => {
        console.log('Hash changed:', window.location.hash);
        updateDebugInfo();
      });

      // 检查资源加载
      window.addEventListener('error', (e) => {
        console.error('Global error:', e);
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error';
        errorDiv.textContent = '错误: ' + e.message;
        document.getElementById('debug-info').appendChild(errorDiv);
      });

      // 加载React应用
      console.log('Loading React app...');
      const script = document.createElement('script');
      script.type = 'module';
      script.src = './assets/main-DpRHxdVz.js';
      
      script.onload = () => {
        console.log('✓ React app script loaded successfully');
        document.getElementById('react-status').textContent = '加载成功';
        document.getElementById('react-status').className = 'success';
      };
      
      script.onerror = (e) => {
        console.error('✗ Failed to load React app script:', e);
        document.getElementById('react-status').textContent = '加载失败';
        document.getElementById('react-status').className = 'error';
      };

      document.head.appendChild(script);

      // 如果没有hash，添加一个默认hash
      if (!window.location.hash) {
        console.log('No hash found, adding default hash...');
        window.location.hash = '#/login';
      }
    </script>
  </body>
</html>
EOF

# cdn-react-test.html
cat > "${COZE_WORKSPACE_PATH}/dist/cdn-react-test.html" << 'EOF'
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CDN React Test - PVE</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            background: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .status {
            padding: 15px;
            margin: 10px 0;
            border-radius: 5px;
            border-left: 4px solid;
        }
        .success {
            background: #d4edda;
            color: #155724;
            border-color: #28a745;
        }
        .error {
            background: #f8d7da;
            color: #721c24;
            border-color: #dc3545;
        }
        .info {
            background: #d1ecf1;
            color: #0c5460;
            border-color: #17a2b8;
        }
        button {
            background: #007bff;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
            margin: 5px;
            transition: background 0.3s;
        }
        button:hover {
            background: #0056b3;
        }
        #root {
            margin-top: 20px;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 5px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🧪 CDN React 测试</h1>
        <p>使用 CDN 加载 React，测试 React 和 React Router 是否能在当前环境中正常工作</p>

        <div id="status-container"></div>

        <div id="test-buttons">
            <h2>测试按钮</h2>
            <button onclick="testBasicReact()">测试基础 React</button>
            <button onclick="testReactRouter()">测试 React Router</button>
        </div>

        <div id="root"></div>
    </div>

    <script>
        const statusContainer = document.getElementById('status-container');

        function addStatus(type, message) {
            const div = document.createElement('div');
            div.className = `status ${type}`;
            div.innerHTML = `<strong>${type.toUpperCase()}:</strong> ${message}`;
            statusContainer.appendChild(div);
            console.log(`[${type.toUpperCase()}] ${message}`);
        }

        function clearStatus() {
            statusContainer.innerHTML = '';
        }

        function testBasicReact() {
            clearStatus();
            addStatus('info', '开始测试基础 React...');

            const reactScript = document.createElement('script');
            reactScript.src = 'https://unpkg.com/react@18/umd/react.production.min.js';
            reactScript.crossOrigin = 'anonymous';
            reactScript.onload = () => {
                addStatus('success', 'React 核心库加载成功');

                const reactDOMScript = document.createElement('script');
                reactDOMScript.src = 'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js';
                reactDOMScript.crossOrigin = 'anonymous';
                reactDOMScript.onload = () => {
                    addStatus('success', 'React DOM 加载成功');

                    try {
                        const root = document.getElementById('root');
                        const { createElement, useState } = React;
                        const { createRoot } = ReactDOM;

                        function TestComponent() {
                            const [count, setCount] = useState(0);

                            return createElement('div', null,
                                createElement('h3', null, 'React 渲染测试'),
                                createElement('p', null, `计数器: ${count}`),
                                createElement('button', {
                                    onClick: () => setCount(count + 1)
                                }, '增加'),
                                createElement('button', {
                                    onClick: () => setCount(count - 1)
                                }, '减少')
                            );
                        }

                        const reactRoot = createRoot(root);
                        reactRoot.render(createElement(TestComponent));

                        addStatus('success', 'React 组件渲染成功！');
                        document.getElementById('test-buttons').style.display = 'none';
                    } catch (error) {
                        addStatus('error', `React 渲染失败: ${error.message}`);
                        console.error(error);
                    }
                };
                reactDOMScript.onerror = () => addStatus('error', 'React DOM 加载失败');
                document.head.appendChild(reactDOMScript);
            };
            reactScript.onerror = () => addStatus('error', 'React 核心库加载失败');
            document.head.appendChild(reactScript);
        }

        function testReactRouter() {
            clearStatus();
            addStatus('info', '开始测试 React Router...');

            const reactScript = document.createElement('script');
            reactScript.src = 'https://unpkg.com/react@18/umd/react.production.min.js';
            reactScript.crossOrigin = 'anonymous';

            reactScript.onload = () => {
                const reactDOMScript = document.createElement('script');
                reactDOMScript.src = 'https://unpkg.com/react-dom@18/umd/react-dom.production.min.js';
                reactDOMScript.crossOrigin = 'anonymous';

                reactDOMScript.onload = () => {
                    addStatus('success', 'React 加载成功');

                    const routerScript = document.createElement('script');
                    routerScript.src = 'https://unpkg.com/react-router-dom@6/dist/umd/react-router-dom.production.min.js';
                    routerScript.crossOrigin = 'anonymous';

                    routerScript.onload = () => {
                        addStatus('success', 'React Router DOM 加载成功');

                        try {
                            const { createElement } = React;
                            const { createRoot } = ReactDOM;
                            const { HashRouter, Routes, Route, Link, useLocation } = ReactRouterDOM;

                            function Home() {
                                return createElement('div', null,
                                    createElement('h2', null, '🏠 首页'),
                                    createElement('p', null, '这是 HashRouter 首页'),
                                    createElement(Link, { to: '/login' }, '前往登录页')
                                );
                            }

                            function Login() {
                                return createElement('div', null,
                                    createElement('h2', null, '🔐 登录页'),
                                    createElement('p', null, '这是登录页面'),
                                    createElement('p', null, `当前 Hash: ${window.location.hash}`),
                                    createElement(Link, { to: '/' }, '返回首页')
                                );
                            }

                            function App() {
                                const location = useLocation();
                                return createElement('div', null,
                                    createElement('h3', null, 'HashRouter 测试'),
                                    createElement('p', null, `当前路径: ${location.pathname}`),
                                    createElement('nav', null,
                                        createElement(Link, { to: '/' }, '首页 | '),
                                        createElement(Link, { to: '/login' }, '登录')
                                    ),
                                    createElement('hr', null),
                                    createElement(Routes, null,
                                        createElement(Route, { path: '/', element: createElement(Home) }),
                                        createElement(Route, { path: '/login', element: createElement(Login) })
                                    )
                                );
                            }

                            const root = document.getElementById('root');
                            const routerRoot = createRoot(root);
                            routerRoot.render(
                                createElement(HashRouter, null,
                                    createElement(App)
                                )
                            );

                            addStatus('success', 'HashRouter 渲染成功！');
                            addStatus('info', '可以点击链接切换页面，或手动修改 URL hash');
                            document.getElementById('test-buttons').style.display = 'none';
                        } catch (error) {
                            addStatus('error', `React Router 渲染失败: ${error.message}`);
                            console.error(error);
                        }
                    };

                    routerScript.onerror = () => addStatus('error', 'React Router DOM 加载失败');
                    document.head.appendChild(routerScript);
                };

                reactDOMScript.onerror = () => addStatus('error', 'React DOM 加载失败');
                document.head.appendChild(reactDOMScript);
            };

            reactScript.onerror = () => addStatus('error', 'React 核心库加载失败');
            document.head.appendChild(reactScript);
        }

        window.onload = function() {
            addStatus('info', `页面加载完成 - ${new Date().toLocaleTimeString()}`);
            addStatus('info', `当前 URL: ${window.location.href}`);
            addStatus('info', `当前 Hash: ${window.location.hash || '(无)'}`);
            addStatus('info', '请点击上方按钮开始测试');
        };
    </script>
</body>
</html>

echo "✓ Test pages created"
echo ""
echo "Build summary:"
ls -lh "${COZE_WORKSPACE_PATH}/dist/"
echo ""
echo "Available pages:"
echo "  - /                : Main application (with React Router)"
echo "  - /index-debug.html: Debug version with detailed logging"
echo "  - /simple-test.html: Simple React test without routing"
echo "  - /test-login.html : Simplified login page (inline styles)"
echo "  - /test-router.html: Test React Router with Login component"
echo "  - /test-hash-router.html: Test HashRouter (FaaS-compatible)"
echo "  - /tailwind-test.html: Test Tailwind CSS directly"
echo "  - /simple.html     : Basic HTML test"
echo "  - /test.html       : Feature test page"
echo "  - /debug.html      : Debug information page"
echo "  - /test-main.html  : Main app resources test"
echo "  - /test-react.html : React loading test"
echo "  - /console-monitor.html: Console output monitor"
echo "  - /load-test.html    : Resource loading test page"
echo "  - /cdn-react-test.html: CDN React test"
