<script setup lang="ts">
import { routes } from '../routes/routes'

const sections = [
  {
    title: '1. Які дані ми зберігаємо',
    text: 'Для роботи акаунта зберігаються ваш нікнейм, відображуване ім’я, електронна пошта, налаштування профілю, публікації, коментарі та підписки.',
  },
  {
    title: '2. Геолокація та приховані місця',
    text: 'Додавання координат улову є добровільним. Якщо увімкнено опцію «Приховати точну локацію», координати й назва водойми не передаються іншим користувачам у відповідях API та залишаються доступними лише автору публікації.',
  },
  {
    title: '3. Безпека та токени доступу',
    text: 'Паролі зберігаються виключно у хешованому вигляді. Для авторизації використовуються захищені JWT-токени.',
  },
  {
    title: '4. Керування вашими даними',
    text: 'Ви можете в будь-який момент редагувати профіль, змінювати видимість локацій, видаляти власні дописи або звернутися до підтримки через сторінку контактів.',
  },
]
</script>

<template>
  <main class="min-h-screen bg-bg-primary py-10 text-text-primary">
    <div class="content-container space-y-6">
      <section class="rounded-3xl border border-border bg-bg-secondary p-6 shadow-xl sm:p-10">
        <p class="text-sm font-semibold uppercase tracking-widest text-accent">SmartFish</p>
        <h1 class="mt-2 text-3xl font-bold">Політика конфіденційності</h1>
        <p class="mt-2 text-sm text-text-secondary">
          Ми поважаємо вашу приватність та дбаємо про захист ваших персональних даних і секретних
          рибальських локацій.
        </p>

        <div class="mt-8 space-y-4">
          <article
            v-for="item in sections"
            :key="item.title"
            class="rounded-2xl border border-border bg-bg-primary p-5"
          >
            <h2 class="text-base font-bold text-text-primary">{{ item.title }}</h2>
            <p class="mt-2 text-sm leading-relaxed text-text-secondary">{{ item.text }}</p>
          </article>
        </div>

        <router-link
          :to="routes.HOME"
          class="mt-6 inline-block text-sm text-text-secondary transition hover:text-accent"
        >
          ← Повернутися до стрічки
        </router-link>
      </section>
    </div>
  </main>
</template>
