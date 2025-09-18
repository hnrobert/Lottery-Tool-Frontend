import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import adminRoutes from './admin';
import { useUserStore } from '@/stores/user';
import { setAuthToken } from '@/api';

// 定义路由
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue'),
    meta: {
      title: '首页',
    },
  },
  {
    path: '/about',
    name: 'About',
    component: () => import('../views/About.vue'),
    meta: {
      title: '关于',
    },
  },
  {
    path: '/lottery',
    name: 'Lottery',
    component: () => import('../views/lottery.vue'),
    meta: {
      title: '抽奖',
    },
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/auth/login.vue'),
    meta: {
      title: '登录',
    },
  },
  // 管理员路由
  ...adminRoutes,
];

// 创建路由实例
const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 路由守卫
router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore();

  // 设置页面标题
  if (to.meta.title) {
    document.title = `${to.meta.title} - 智能抽奖工具`;
  }

  // 检查是否需要认证
  if (to.meta.requiresAuth) {
    // 如果没有token，重定向到登录页
    if (!userStore.isLoggedIn) {
      next({
        name: 'Login',
        query: { backurl: encodeURIComponent(to.fullPath) },
      });
      return;
    }

    // 设置API token
    if (userStore.token) {
      setAuthToken(userStore.token);
    }

    // 如果有token但没有用户信息，尝试获取用户信息
    if (!userStore.userInfo) {
      try {
        await userStore.fetchUserInfo();
      } catch {
        // 获取用户信息失败，token可能无效，清除并重定向到登录页
        userStore.clearToken();
        next({
          name: 'Login',
          query: { backurl: encodeURIComponent(to.fullPath) },
        });
        return;
      }
    }

    // 检查用户状态
    if (userStore.userInfo?.status === 'inactive') {
      // 用户被禁用，清除登录状态并重定向
      userStore.clearToken();
      next({
        name: 'Login',
        query: { error: 'account_disabled' },
      });
      return;
    }

    // 再次验证用户信息是否有效
    if (!userStore.userInfo || !userStore.isAdmin) {
      // 用户信息无效或不是管理员，清除登录状态
      userStore.clearToken();
      next({
        name: 'Login',
        query: { backurl: encodeURIComponent(to.fullPath) },
      });
      return;
    }
  }

  // 如果已登录且访问登录页，重定向到dashboard
  if (to.name === 'Login' && userStore.isLoggedIn) {
    next({ name: 'Dashboard' });
    return;
  }

  next();
});

export default router;
