<script setup lang="ts">
import { ref } from 'vue'
import { useFormRules } from '../hooks/useFormRules'
import { useAuthSubmit } from '../composables/useAuthSubmit'
import type { LoginFormData } from '../types/types/auth.type'

const { formRef, loading, handleSubmit } = useAuthSubmit()
void formRef
const rules = useFormRules('login')

const formData = ref<LoginFormData>({
  email: '',
  password: '',
})
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-[#0a0f1a] px-4 py-8">
    <div class="w-full max-w-md p-8 bg-[#111827] rounded-lg border border-[#1e3a4f]">
      <h1 class="text-2xl font-bold text-[#f1f5f9] mb-6 text-center">Вхід</h1>

      <n-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        @submit="handleSubmit('login', formData)($event)"
      >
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
        Немає акаунту?
        <router-link to="/register" class="text-[#0ea5e9]">Зареєструватися</router-link>
      </p>
    </div>
  </div>
</template>
