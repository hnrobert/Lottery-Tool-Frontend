import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { createPersistedState } from 'pinia-plugin-persistedstate';
import { Toaster } from 'vue-sonner';
import App from './App.vue';
import router from './router';
import { useUserStore } from './stores/user';
import './index.css';

const app = createApp(App);
const pinia = createPinia();

pinia.use(createPersistedState());
app.use(pinia);
app.use(router);
app.component('Toaster', Toaster);

// 初始化用户状态
const initializeApp = async () => {
  const userStore = useUserStore();
  await userStore.initialize();
  app.mount('#app');
};

initializeApp();
