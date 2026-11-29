<script setup lang="ts">
import { computed } from 'vue'
import { routes } from '../routes/routes'
import { useAuthStore } from '../stores/auth'

const currentYear = computed(() => new Date().getFullYear())
const authStore = useAuthStore()

const quickLinks = computed(() => [
  { label: 'Головна стрічка', path: routes.HOME || '/' },
  { label: 'Додати улов', path: routes.CREATE_POST || '/post/create' },
  { label: 'Збережені пости', path: routes.SAVED_POSTS || '/saved' },
  {
    label: 'Мій профіль',
    path: authStore.user?.username
      ? `/profile/${encodeURIComponent(authStore.user.username)}`
      : routes.LOGIN,
  },
])

const infoLinks = [
  { label: 'Пошук', path: routes.SEARCH },
  { label: 'Сповіщення', path: routes.NOTIFICATIONS },
  { label: 'Правила спільноти', path: '/terms' },
  { label: 'Конфіденційність', path: '/privacy' },
]

const socialLinks = [
  { icon: 'fa-brands fa-telegram', href: 'https://t.me', label: 'Telegram' },
  { icon: 'fa-brands fa-github', href: 'https://github.com', label: 'GitHub' },
  { icon: 'fa-brands fa-instagram', href: 'https://instagram.com', label: 'Instagram' },
  { icon: 'fa-brands fa-youtube', href: 'https://youtube.com', label: 'YouTube' },
]
</script>

<template>
  <footer
    class="bg-bg-secondary border-t border-border text-text-secondary mt-16 transition-colors"
  >
    <div class="page-container py-12">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
        <div class="md:col-span-5 flex flex-col gap-4">
          <router-link to="/" class="flex items-center gap-3 w-fit group">
            <img
              src="../assets/logo-fish.jpg"
              alt="SmartFish Logo"
              class="h-12 w-12 rounded-full object-cover border border-border group-hover:border-accent transition duration-300 shadow-md"
            />
            <span class="text-2xl font-bold tracking-tight">
              <span class="text-green-500">Smart</span><span class="text-text-accent">Fish</span>
            </span>
          </router-link>

          <p class="text-sm text-text-muted leading-relaxed max-w-sm">
            Платформа та інтерактивна спільнота рибалок. Діліться своїми найкращими уловами,
            відкривайте перевірені водойми та знаходьте однодумців по всій країні.
          </p>

          <div class="flex items-center gap-2.5 pt-2">
            <a
              v-for="social in socialLinks"
              :key="social.label"
              :href="social.href"
              target="_blank"
              rel="noopener noreferrer"
              class="w-9 h-9 rounded-lg bg-bg-tertiary border border-border flex items-center justify-center text-text-muted hover:text-accent hover:border-accent/60 hover:bg-bg-primary transition duration-200 cursor-pointer"
              :title="social.label"
            >
              <i :class="social.icon" class="text-sm"></i>
            </a>
          </div>
        </div>

        <div class="md:col-span-3">
          <h4
            class="text-sm font-semibold text-text-primary uppercase tracking-wider mb-4 flex items-center gap-2"
          >
            <span>Навігація</span>
          </h4>
          <ul class="space-y-2.5 text-sm">
            <li v-for="link in quickLinks" :key="link.path">
              <router-link
                :to="link.path"
                class="hover:text-accent hover:translate-x-1 inline-block transition-all duration-200 text-text-muted hover:text-text-primary"
              >
                {{ link.label }}
              </router-link>
            </li>
          </ul>
        </div>

        <div class="md:col-span-4">
          <h4 class="text-sm font-semibold text-text-primary uppercase tracking-wider mb-4">
            Інформація
          </h4>
          <ul class="space-y-2.5 text-sm mb-6">
            <li v-for="link in infoLinks" :key="link.path">
              <router-link
                :to="link.path"
                class="hover:text-accent hover:translate-x-1 inline-block transition-all duration-200 text-text-muted hover:text-text-primary"
              >
                {{ link.label }}
              </router-link>
            </li>
          </ul>

          <div
            class="bg-bg-tertiary/60 border border-border/80 rounded-xl p-3.5 flex items-start gap-3"
          >
            <i class="fa-solid fa-fish-fins text-xl shrink-0 text-accent mt-0.5"></i>
            <div class="text-xs text-text-muted leading-relaxed">
              <span class="font-medium text-text-primary">Ні хвоста, ні луски!</span>
              Фіксуйте вагу, довжину та наживку у своїх записах, щоб пам'ятати кожен трофей.
            </div>
          </div>
        </div>
      </div>

      <div
        class="border-t border-border/60 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted"
      >
        <p>© {{ currentYear }} SmartFish. Всі права захищені.</p>
        <p class="flex items-center gap-1.5">
          <span>Створено для рибалок</span>
          <i class="fa-solid fa-fish text-accent"></i>
        </p>
      </div>
    </div>
  </footer>
</template>
