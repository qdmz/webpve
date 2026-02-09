import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  define: {
    global: 'globalThis',
  },
  base: '/',
  server: {
    port: 5000,
    host: '0.0.0.0',
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        secure: false,
      },
    },
    allowedHosts: ['pve.hknas.ypvps.com', 'localhost', '127.0.0.1'],
    hmr: {
      overlay: true,
      path: '/hot/vite-hmr',
      protocol: 'ws',
      host: '0.0.0.0',
      port: 5000,
      clientPort: 5000,
      timeout: 30000,
    },
  },
  preview: {
    port: 5000,
    host: '0.0.0.0',
    allowedHosts: true,
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Expires': '0',
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        simple: resolve(__dirname, 'simple-test.html'),
        testLogin: resolve(__dirname, 'test-login.html'),
        testRouter: resolve(__dirname, 'test-router.html'),
        testHashRouter: resolve(__dirname, 'test-hash-router.html'),
      },
      output: {
        manualChunks: undefined,
      },
    },
    chunkSizeWarningLimit: 1000,
  },
});
