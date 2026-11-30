<script setup lang="ts">
import { routes } from '../routes/routes'

const rules = [
  {
    title: '1. Повага до учасників спільноти',
    text: 'Спілкуйтеся ввічливо у коментарях і дописах. Образи, дискримінація, спам та провокації заборонені.',
  },
  {
    title: '2. Законна та етична риболовля',
    text: 'Публікації, що пропагують браконьєрство, заборонені знаряддя ловлі чи порушення нерестових обмежень, підлягають видаленню модераторами.',
  },
  {
    title: '3. Достовірний контент',
    text: 'Публікуйте власні фотографії та звіти про улови. Не видавайте чужі матеріали за свої та не розміщуйте рекламу без узгодження.',
  },
  {
    title: '4. Відповідальність за обліковий запис',
    text: 'Користувач самостійно відповідає за збереження доступу до свого акаунта та інформацію, яку публікує на платформі.',
  },
]
</script>

<template>
  <main class="min-h-screen bg-bg-primary py-10 text-text-primary">
    <div class="content-container space-y-6">
      <section class="rounded-3xl border border-border bg-bg-secondary p-6 shadow-xl sm:p-10">
        <p class="text-sm font-semibold uppercase tracking-widest text-accent">SmartFish</p>
        <h1 class="mt-2 text-3xl font-bold">Правила спільноти</h1>
        <p class="mt-2 text-sm text-text-secondary">
          Дотримання цих простих правил допомагає зберігати SmartFish дружньою та корисною
          платформою для кожного рибалки.
        </p>

        <div class="mt-8 space-y-4">
          <article
            v-for="rule in rules"
            :key="rule.title"
            class="rounded-2xl border border-border bg-bg-primary p-5"
          >
            <h2 class="text-base font-bold text-text-primary">{{ rule.title }}</h2>
            <p class="mt-2 text-sm leading-relaxed text-text-secondary">{{ rule.text }}</p>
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
