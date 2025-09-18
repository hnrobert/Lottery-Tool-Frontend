<script setup lang="ts">

import { ref } from 'vue';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const emits = defineEmits<{
  (e: 'submit', payload: { username: string; password: string }): void
}>();

const props = defineProps<{
  loading?: boolean;
}>();

const username = ref('');
const password = ref('');

const onSubmit = (e: Event) => {
  e.preventDefault();
  if (props.loading) return;
  emits('submit', { username: username.value, password: password.value });
};
</script>

<template>
  <div class="flex flex-col gap-6">
    <form @submit="onSubmit">
      <div class="flex flex-col gap-6">
        <div class="flex flex-col gap-6">
          <div class="grid gap-2">
            <Label html-for="username">用户名</Label>
            <Input
              id="username"
              type="text"
              v-model="username"
              placeholder="请输入用户名"
              :disabled="loading"
              required
            />
          </div>
          <div class="grid gap-2">
            <Label html-for="password">密码</Label>
            <Input
              id="password"
              type="password"
              v-model="password"
              placeholder="请输入密码"
              :disabled="loading"
              required
            />
          </div>
          <Button type="submit" class="w-full" :disabled="loading">
            <span v-if="loading" class="flex items-center space-x-2">
              <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>登录中...</span>
            </span>
            <span v-else>登录</span>
          </Button>
        </div>
      </div>
    </form>
    <div class="text-balance text-center text-xs text-muted-foreground">
      系统仅供管理员使用，请使用有效的管理员账户登录
    </div>
    <div class="mt-2 text-center">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger as-child>
            <Button variant="link" type="button" class="text-xs text-blue-500 cursor-not-allowed" disabled>
              注册
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <span>暂不支持注册</span>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  </div>
</template>
