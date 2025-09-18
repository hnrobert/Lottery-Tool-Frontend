import { defineStore } from 'pinia';
import { authApi, setAuthToken, clearAuthToken } from '@/api';

interface UserInfo {
  id: number;
  username: string;
  email: string;
  role: 'admin' | 'super_admin';
  status: 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

interface UserState {
  token: string | null;
  userInfo: UserInfo | null;
  isLoading: boolean;
}

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    token: null,
    userInfo: null,
    isLoading: false,
  }),
  getters: {
    isLoggedIn: (state) => !!state.token && !!state.userInfo,
    isSuperAdmin: (state) => state.userInfo?.role === 'super_admin',
    isAdmin: (state) =>
      state.userInfo?.role === 'admin' ||
      state.userInfo?.role === 'super_admin',
  },
  actions: {
    setToken(token: string) {
      this.token = token;
      setAuthToken(token);
    },
    clearToken() {
      this.token = null;
      this.userInfo = null;
      clearAuthToken();
    },
    setUserInfo(userInfo: UserInfo) {
      this.userInfo = userInfo;
    },
    async fetchUserInfo() {
      if (!this.token) {
        throw new Error('No token available');
      }

      this.isLoading = true;
      try {
        setAuthToken(this.token);
        const response = await authApi.me();
        this.setUserInfo(response.user);
        return response.user;
      } catch (error) {
        // 如果获取用户信息失败，清除token
        this.clearToken();
        throw error;
      } finally {
        this.isLoading = false;
      }
    },
    async logout() {
      this.clearToken();
      // 这里可以调用logout API
    },
    // 初始化方法：在应用启动时调用
    async initialize() {
      if (this.token && !this.userInfo) {
        try {
          await this.fetchUserInfo();
        } catch {
          // 如果初始化失败，清除无效token
          this.clearToken();
        }
      }
    },
  },
  persist: true,
});
