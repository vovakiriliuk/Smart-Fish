<template>
  <div class="min-h-screen flex items-center justify-center bg-[#0a0f1a] py-8">
    <div class="w-full max-w-md p-8 bg-[#111827] rounded-lg border border-[#1e3a4f]">
      <h1 class="text-2xl font-bold text-[#f1f5f9] mb-6 text-center">Реєстрація</h1>
      
      <n-form ref="formRef" :model="formData" :rules="rules" @submit.prevent="handleSubmit">
        <n-form-item path="username" label="Нікнейм">
          <n-input v-model:value="formData.username" placeholder="Ваш нікнейм" />
        </n-form-item>
        
        <n-form-item path="displayName" label="Ім'я для відображення">
          <n-input v-model:value="formData.displayName" placeholder="Як до вас звертатися?" />
        </n-form-item>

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
          Зареєструватися
        </n-button>
      </n-form>
      
      <p class="text-[#94a3b8] text-center mt-4">
        Вже маєте акаунт? <router-link to="/login" class="text-[#0ea5e9]">Увійти</router-link>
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
  username: '',
  displayName: '',
  email: '',
  password: ''
});

// Правила Zod з ТЗ
const registerSchema = z.object({
  username: z.string().min(3, 'Мінімум 3 символи').max(30).regex(/^[a-z0-9_]+$/, 'Тільки малі літери, цифри та _'),
  displayName: z.string().min(2, 'Мінімум 2 символи').max(50),
  email: z.string().email('Невалідний email'),
  password: z.string()
    .min(8, 'Мінімум 8 символів')
    .regex(/[A-Z]/, 'Мінімум 1 велика літера')
    .regex(/[0-9]/, 'Мінімум 1 цифра')
});

// Хелпер для валідації (використовуємо issues, щоб не було підкреслень TS)
function validateZod(schema: z.ZodTypeAny, value: string) {
  const result = schema.safeParse(value);
  if (!result.success) return new Error(result.error.issues[0].message);
  return true;
}

const rules: FormRules = {
  username: { required: true, trigger: ['blur', 'input'], validator: (_, v) => validateZod(registerSchema.shape.username, v) },
  displayName: { required: true, trigger: ['blur', 'input'], validator: (_, v) => validateZod(registerSchema.shape.displayName, v) },
  email: { required: true, trigger: ['blur', 'input'], validator: (_, v) => validateZod(registerSchema.shape.email, v) },
  password: { required: true, trigger: ['blur', 'input'], validator: (_, v) => validateZod(registerSchema.shape.password, v) }
};

const handleSubmit = (e: Event) => {
  e.preventDefault();
  formRef.value?.validate(async (errors) => {
    if (!errors) {
      loading.value = true;
      try {
        await authStore.register(formData.value);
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