import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import type { FormInst } from 'naive-ui';
import { useMessage } from 'naive-ui';

export const useAuthSubmit = () => {
  const formRef = ref<FormInst | null>(null);
  const loading = ref(false);
  const router = useRouter();
  const authStore = useAuthStore();
  const message = useMessage();

  const handleSubmit = (action: 'login' | 'register', formData: any) => {
    return (e: Event) => {
      e.preventDefault();
      formRef.value?.validate(async (errors) => {
        if (!errors) {
          loading.value = true;
          try {
            if (action === 'login') {
              await authStore.login(formData);
            } else {
              await authStore.register(formData);
            }
            router.push('/');
          } catch (error: any) {
            message.error(error.response?.data?.message || 'Не вдалося виконати авторизацію');
          } finally {
            loading.value = false;
          }
        }
      });
    };
  };

  return { formRef, loading, handleSubmit };
};
