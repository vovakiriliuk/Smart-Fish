<script setup lang="ts">
import { reactive, ref } from 'vue'
import { NButton, NForm, NFormItem, NInput, useMessage } from 'naive-ui'

const message = useMessage()
const sending = ref(false)

const form = reactive({
  name: '',
  email: '',
  topic: '',
  body: '',
})

const contactChannels = [
  {
    icon: 'fa-solid fa-envelope',
    label: 'Електронна пошта',
    value: 'support@smartfish.ua',
    hint: 'Відповідаємо протягом 24 годин',
  },
  {
    icon: 'fa-brands fa-telegram',
    label: 'Telegram-спільнота',
    value: '@smartfish_community',
    hint: 'Швидкий зв’язок і новини платформи',
  },
  {
    icon: 'fa-solid fa-clock',
    label: 'Графік підтримки',
    value: 'Пн–Пт, 09:00 – 19:00',
    hint: 'За київським часом (EET)',
  },
]

const handleSubmit = () => {
  if (!form.name.trim() || !form.email.trim() || !form.body.trim()) {
    message.warning('Будь ласка, заповніть ім’я, email та повідомлення')
    return
  }

  sending.value = true
  setTimeout(() => {
    sending.value = false
    message.success('Повідомлення надіслано! Дякуємо за звернення.')
    form.name = ''
    form.email = ''
    form.topic = ''
    form.body = ''
  }, 300)
}
</script>

<template>
  <main class="min-h-screen bg-bg-primary py-10 text-text-primary">
    <div class="content-container space-y-8">
      <section class="rounded-3xl border border-border bg-bg-secondary p-6 shadow-xl sm:p-10">
        <p class="text-sm font-semibold uppercase tracking-widest text-accent">Зворотний зв’язок</p>
        <h1 class="mt-2 text-3xl font-bold sm:text-4xl">Контакти</h1>
        <p class="mt-3 max-w-2xl text-sm leading-relaxed text-text-secondary sm:text-base">
          Маєте запитання щодо роботи SmartFish, пропозицію щодо нових функцій або бажаєте
          повідомити про помилку? Напишіть нам — ми завжди відкриті до діалогу зі спільнотою.
        </p>
      </section>

      <div class="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.3fr]">
        <section class="space-y-4">
          <div
            v-for="item in contactChannels"
            :key="item.label"
            class="flex items-start gap-4 rounded-2xl border border-border bg-bg-secondary p-5"
          >
            <div
              class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-lg text-accent"
            >
              <i :class="item.icon"></i>
            </div>
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-text-muted">
                {{ item.label }}
              </p>
              <p class="mt-1 font-semibold text-text-primary">{{ item.value }}</p>
              <p class="mt-0.5 text-xs text-text-secondary">{{ item.hint }}</p>
            </div>
          </div>
        </section>

        <section class="rounded-2xl border border-border bg-bg-secondary p-6 sm:p-8">
          <h2 class="mb-5 text-xl font-bold">Написати нам</h2>

          <n-form label-placement="top" class="space-y-2" @submit.prevent="handleSubmit">
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <n-form-item label="Ваше ім’я" required>
                <n-input v-model:value="form.name" placeholder="Олександр" />
              </n-form-item>

              <n-form-item label="Email" required>
                <n-input v-model:value="form.email" placeholder="you@example.com" />
              </n-form-item>
            </div>

            <n-form-item label="Тема звернення">
              <n-input v-model:value="form.topic" placeholder="Пропозиція, баг або співпраця" />
            </n-form-item>

            <n-form-item label="Повідомлення" required>
              <n-input
                v-model:value="form.body"
                type="textarea"
                :rows="4"
                placeholder="Опишіть ваше питання або ідею..."
              />
            </n-form-item>

            <div class="flex justify-end pt-2">
              <n-button type="primary" :loading="sending" @click="handleSubmit">
                Надіслати повідомлення
              </n-button>
            </div>
          </n-form>
        </section>
      </div>
    </div>
  </main>
</template>
