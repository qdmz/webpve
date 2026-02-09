import api from './api';
import { AuthResponse, User } from '../types';

export const authService = {
  // 用户登录
  login: async (email: string, password: string): Promise<AuthResponse> => {
    console.log('[authService] Calling login API with:', email);
    const response = await api.post('/auth/login', {
      email,
      password,
    });
    console.log('[authService] Raw response:', response);
    console.log('[authService] Response data:', response.data);

    // 后端返回格式: {success: true, data: {user: ..., accessToken: ...}}
    // 前端期望格式: {user: ..., token: ...}
    if (response.data && response.data.data) {
      console.log('[authService] Converting backend format to frontend format');
      const result = {
        user: response.data.data.user,
        token: response.data.data.accessToken,
      };
      console.log('[authService] Converted result:', result);
      return result;
    }
    console.log('[authService] No conversion needed, returning as-is');
    return response.data;
  },

  // 用户注册
  register: async (
    username: string,
    email: string,
    password: string
  ): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', {
      username,
      email,
      password,
    });
    return response.data;
  },

  // 获取当前用户信息
  getCurrentUser: async (): Promise<User> => {
    const response = await api.get<User>('/auth/profile');
    return response.data;
  },

  // 更新用户信息
  updateProfile: async (data: Partial<User>): Promise<User> => {
    const response = await api.put<User>('/auth/profile', data);
    return response.data;
  },

  // 修改密码
  changePassword: async (
    oldPassword: string,
    newPassword: string
  ): Promise<void> => {
    await api.post('/auth/change-password', {
      oldPassword,
      newPassword,
    });
  },

  // 登出
  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },

  // 刷新令牌
  refreshToken: async (refreshToken: string): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/refresh', {
      refreshToken,
    });
    return response.data;
  },
};
