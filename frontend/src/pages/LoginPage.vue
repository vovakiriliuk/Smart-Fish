<template>
  <div class="min-h-screen flex items-center justify-center bg-[#0a0f1a]">
    <div class="w-full max-w-md p-8 bg-[#111827] rounded-lg border border-[#1e3a4f]">
      <h1 class="text-2xl font-bold text-[#f1f5f9] mb-6 text-center">Вхід</h1>
      
      <n-form ref="formRef" :model="formData" :rules="rules" @submit.prevent="handleSubmit">
        <n-form-item path="email" label="Email">
          <n-input v-model:value="formData.email" placeholder="Email" />
        </n-form-item>
        
        <n-form-item path="password" label="Пароль">
          <n-input 
            v-model:value="formData.password" 
            type="password" 
            show-password-on="click" 
            placeholder="Пароль" 
          />
        </n-form-item>
        
        <n-button 
          type="primary" 
          block 
          attr-type="submit" 
          :loading="loading"
          class="mt-4 bg-gradient-to-r from-[#0ea5e9] to-[#14b8a6] border-none"
        >
          Увійти
        </n-button>
      </n-form>
      
      <p class="text-[#94a3b8] text-center mt-4">
        Немає акаунту? <router-link to="/register" class="text-[#0ea5e9]">Зареєструватися</router-link>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { z } from 'zod';
import type { FormInst, FormRules } from 'naive-ui';

const router = useRouter();
const authStore = useAuthStore();
const formRef = ref<FormInst | null>(null);
const loading = ref(false);

const formData = ref({
  email: '',
  password: ''
});

const loginSchema = z.object({
  email: z.string().email('Невалідний email'),
  password: z.string().min(8, 'Мінімум 8 символів')
});

const rules: FormRules = {
  email: {
    required: true,
    trigger: ['blur', 'input'],
    validator: (_, value) => {
      const result = loginSchema.shape.email.safeParse(value);
      if (!result.success) return new Error(result.error.issues[0].message);
      return true;
    }
  },
  password: {
    required: true,
    trigger: ['blur', 'input'],
    validator: (_, value) => {
      const result = loginSchema.shape.password.safeParse(value);
      if (!result.success) return new Error(result.error.issues[0].message);
      return true;
    }
  }
};

const handleSubmit = (e: Event) => {
  e.preventDefault();
  formRef.value?.validate(async (errors) => {
    if (!errors) {
      loading.value = true;
      try {
        await authStore.login(formData.value);
        router.push('/');
      } catch (error) {
        console.error(error);
      } finally {
        loading.value = false;
      }
    }
  });
};
</script>