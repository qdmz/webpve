import axios from 'axios';
import { useAuthStore } from '../store/authStore';

let apiInstance = axios.create({
  baseURL: '/api',
  timeout: 30000,
});

// 请求拦截器
apiInstance.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    console.log('[API Request]', config.method?.toUpperCase(), config.url, 'Token:', token ? token.substring(0, 20) + '...' : 'none');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
apiInstance.interceptors.response.use(
  (response) => {
    console.log('[API Response]', response.config.url, 'Status:', response.status);
    return response;
  },
  (error) => {
    console.error('[API Response Error]', error.config?.url, 'Status:', error.response?.status, 'Error:', error.message);
    // 移除自动跳转逻辑,让各个页面自己处理 API 失败
    // 只在明确需要认证的操作失败时才清除登录状态
    if (error.response?.status === 401 && window.location.pathname !== '/login') {
      console.log('收到 401 响应,但保持当前登录状态,使用本地缓存数据');
    }
    return Promise.reject(error);
  }
);

  // 初始化 API baseURL
  const initAPI = async () => {
    // 优先从localStorage读取，但确保使用相对路径
    const storedBaseURL = localStorage.getItem('pve-api-baseurl');
    
    // 验证存储的baseURL是否为相对路径，如果不是则使用默认值
    const isValidRelativePath = storedBaseURL && !storedBaseURL.startsWith('http');
    const targetBaseURL = isValidRelativePath ? storedBaseURL : '/api';
    
    apiInstance.defaults.baseURL = targetBaseURL;
    localStorage.setItem('pve-api-baseurl', targetBaseURL);
    console.log('[API] Using target baseURL:', targetBaseURL);
  };

// 启动初始化
initAPI();

export default apiInstance;