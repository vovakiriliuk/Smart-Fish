<script setup lang="ts">
import { useRouter } from 'vue-router'
import { NButton } from 'naive-ui'
import { routes } from '../routes/routes'

const router = useRouter()

const highlights = [
  {
    icon: 'fa-solid fa-map-location-dot',
    title: 'Інтерактивна карта водойм',
    description:
      'Відмічайте точні координати улову на карті з автоматичним визначенням назви локації та приховуйте секретні місця від інших користувачів.',
  },
  {
    icon: 'fa-solid fa-fish-fins',
    title: 'Щоденник трофеїв',
    description:
      'Фіксуйте вид риби, вагу, довжину, снасті, метод ловлі та наживку, щоб накопичувати власну статистику й ділитися досвідом.',
  },
  {
    icon: 'fa-solid fa-users',
    title: 'Жива спільнота рибалок',
    description:
      'Підписуйтесь на однодумців, коментуйте звіти, зберігайте корисні публікації в закладки та шукайте локації й теги по всій Україні.',
  },
]
</script>

<template>
  <main class="min-h-screen bg-bg-primary py-10 text-text-primary">
    <div class="content-container space-y-8">
      <section class="rounded-3xl border border-border bg-bg-secondary p-6 shadow-xl sm:p-10">
        <p class="text-sm font-semibold uppercase tracking-widest text-accent">Про платформу</p>
        <h1 class="mt-2 text-3xl font-bold sm:text-4xl">
          <span class="text-green-500">Smart</span>Fish — спільнота сучасних рибалок
        </h1>
        <p class="mt-4 max-w-3xl text-base leading-relaxed text-text-secondary">
          SmartFish створено для тих, хто любить риболовлю, цінує природу та хоче ділитися
          реальними звітами з водойм. Ми об’єднуємо рибалок-початківців і досвідчених спортсменів
          в одному зручному просторі для обміну досвідом, точками ловлі та трофеями.
        </p>

        <div class="mt-7 flex flex-wrap gap-3">
          <n-button type="primary" size="large" @click="router.push(routes.HOME)">
            Перейти до стрічки
          </n-button>
          <n-button secondary size="large" @click="router.push(routes.CREATE_POST)">
            Додати свій улов
          </n-button>
        </div>
      </section>

      <section class="grid grid-cols-1 gap-6 md:grid-cols-3">
        <article
          v-for="item in highlights"
          :key="item.title"
          class="rounded-2xl border border-border bg-bg-secondary p-6 transition hover:-translate-y-0.5 hover:border-accent/60"
        >
          <div
            class="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-xl text-accent"
          >
            <i :class="item.icon"></i>
          </div>
          <h2 class="text-lg font-bold">{{ item.title }}</h2>
          <p class="mt-2 text-sm leading-relaxed text-text-secondary">
            {{ item.description }}
          </p>
        </article>
      </section>

      <section class="rounded-2xl border border-border bg-bg-secondary p-6 sm:p-8">
        <h2 class="text-xl font-bold">Наші принципи</h2>
        <div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div class="rounded-xl border border-border bg-bg-primary p-4">
            <h3 class="font-semibold text-accent-2">Повага до водойм</h3>
            <p class="mt-1 text-sm text-text-secondary">
              Підтримуємо відповідальне ставлення до природи, дотримання правил рибальства та
              принцип «спіймав — відпусти».
            </p>
          </div>
          <div class="rounded-xl border border-border bg-bg-primary p-4">
            <h3 class="font-semibold text-accent">Приватність точок</h3>
            <p class="mt-1 text-sm text-text-secondary">
              Автор сам вирішує, чи показувати точну локацію улову спільноті, чи залишити її
              видимою лише у власному профілі.
            </p>
          </div>
        </div>
      </section>
    </div>
  </main>
</template>
