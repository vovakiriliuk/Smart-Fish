<script setup lang="ts">
import { ref } from 'vue';
import { useFormRules } from '../hooks/useFormRules';
import { useAuthSubmit } from '../composables/useAuthSubmit';
import type { RegisterFormData } from '../types/types/auth.type';

const { formRef, loading, handleSubmit } = useAuthSubmit();
void formRef;
const rules = useFormRules('register');

const formData = ref<RegisterFormData>({
  username: '',
  displayName: '',
  email: '',
  password: ''
});
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-[#0a0f1a] py-8">
    <div class="w-full max-w-md p-8 bg-[#111827] rounded-lg border border-[#1e3a4f]">
      <h1 class="text-2xl font-bold text-[#f1f5f9] mb-6 text-center">Реєстрація</h1>
      
      <n-form ref="formRef" :model="formData" :rules="rules" @submit="handleSubmit('register', formData)($event)">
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
