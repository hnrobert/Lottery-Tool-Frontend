<template>
  <div
    class="flex min-h-svh w-full items-center justify-center px-8 bg-gradient-to-br from-blue-50 to-indigo-100"
  >
    <!-- 错误提示 -->
    <div v-if="errorMessage" class="fixed top-4 right-4 z-50">
      <div
        class="bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center space-x-2"
      >
        <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fill-rule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
            clip-rule="evenodd"
          ></path>
        </svg>
        <span>{{ errorMessage }}</span>
      </div>
    </div>

    <div class="w-full max-w-md">
      <div
        class="bg-white/80 backdrop-blur-lg shadow-xl rounded-2xl p-8 border border-white/20"
      >
        <div class="text-center mb-8">
          <h1 class="text-3xl font-bold text-gray-900 mb-2">管理员登录</h1>
          <p class="text-gray-600">请使用管理员账户登录系统</p>
        </div>

        <LoginForm @submit="handleLogin" :loading="isLoading" />

        <div class="mt-6 text-center">
          <button
            @click="$router.push('/')"
            class="text-sm text-blue-600 hover:text-blue-800 transition-colors"
          >
            ← 返回首页
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import LoginForm from '@/components/auth/loginForm.vue';
import API, { setAuthToken } from '@/api';
import { useUserStore } from '@/stores/user';
import { toast } from 'vue-sonner';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

const isLoading = ref(false);
const errorMessage = ref('');

// 处理URL中的错误参数
onMounted(() => {
  const error = route.query.error;
  if (error === 'account_disabled') {
    errorMessage.value = '您的账户已被禁用，请联系管理员';
    setTimeout(() => {
      errorMessage.value = '';
    }, 5000);
  }
});

const handleLogin = async (values: { username: string; password: string }) => {
  isLoading.value = true;
  errorMessage.value = '';

  try {
    const response = await API.auth.login(values);

    // 设置 token 和用户信息
    setAuthToken(response.token);
    userStore.setToken(response.token);

    // 确保 userInfo 存在并设置
    if (response.user) {
      userStore.setUserInfo(response.user);
    }

    const backurlRaw = route.query.backurl;
    const backurl = Array.isArray(backurlRaw) ? backurlRaw[0] : backurlRaw;
    const decoded = backurl ? decodeURIComponent(backurl) : '';

    toast.success('登录成功');

    // 使用 nextTick 确保状态更新后再跳转
    await new Promise((resolve) => setTimeout(resolve, 100));

    if (decoded && decoded.startsWith('/')) {
      await router.replace(decoded);
    } else {
      await router.replace({ name: 'Dashboard' });
    }
  } catch (err) {
    const message =
      typeof err === 'string'
        ? err
        : err instanceof Error
          ? err.message
          : '登录失败，请检查用户名或密码';
    errorMessage.value = message;
    toast.error(message);

    // 5秒后自动清除错误消息
    setTimeout(() => {
      errorMessage.value = '';
    }, 5000);
  } finally {
    isLoading.value = false;
  }
};
</script>
