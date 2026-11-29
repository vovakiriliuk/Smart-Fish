<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { routes } from '../routes/routes'

const router = useRouter()
const authStore = useAuthStore()
const isDrawerOpen = ref(false)
const isUserMenuOpen = ref(false)

const profilePath = computed(() => authStore.user?.username ? `/profile/${encodeURIComponent(authStore.user.username)}` : routes.LOGIN)
const userInitial = computed(() => authStore.user?.displayName?.[0]?.toUpperCase() || authStore.user?.username?.[0]?.toUpperCase() || 'U')
const avatarUrl = computed(() => authStore.user?.avatarUrl || null)
const links = computed(() => [
  { label: 'Головна', to: routes.HOME, icon: 'fa-solid fa-house' },
  { label: 'Підписки', to: routes.FOLLOWING, icon: 'fa-solid fa-user-group', auth: true },
  { label: 'Пошук', to: routes.SEARCH, icon: 'fa-solid fa-magnifying-glass' },
  { label: 'Додати улов', to: routes.CREATE_POST, icon: 'fa-solid fa-plus', auth: true },
  { label: 'Збережене', to: routes.SAVED_POSTS, icon: 'fa-solid fa-bookmark', auth: true },
  { label: 'Сповіщення', to: routes.NOTIFICATIONS, icon: 'fa-solid fa-bell', auth: true },
])
const visibleLinks = computed(() => links.value.filter((link) => !link.auth || Boolean(authStore.user)))

const closeMenus = () => {
  isDrawerOpen.value = false
  isUserMenuOpen.value = false
}

const logout = async () => {
  closeMenus()
  await authStore.logout()
  await router.push(routes.HOME)
}

const handleEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape') closeMenus()
}

onMounted(() => document.addEventListener('keydown', handleEscape))
onBeforeUnmount(() => document.removeEventListener('keydown', handleEscape))
</script>

<template>
  <nav class="flex items-center" aria-label="Головна навігація">
    <div class="hidden items-center gap-1 lg:flex">
      <router-link v-for="link in visibleLinks" :key="link.to" :to="link.to" class="rounded-lg px-2.5 py-2 text-sm text-text-secondary transition hover:bg-bg-secondary hover:text-text-primary xl:px-3" active-class="!bg-accent/10 !text-accent">
        {{ link.label }}
      </router-link>
      <router-link v-if="authStore.user?.role === 'admin'" :to="routes.ADMIN" class="rounded-lg px-3 py-2 text-sm text-accent transition hover:bg-accent/10" active-class="bg-accent/10">Адмінка</router-link>
    </div>

    <div class="ml-2 hidden items-center gap-2 sm:flex">
      <template v-if="!authStore.user">
        <router-link :to="routes.LOGIN" class="rounded-lg px-3 py-2 text-sm text-text-secondary transition hover:text-text-primary">Увійти</router-link>
        <router-link :to="routes.REGISTER" class="rounded-lg bg-accent px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-accent-2">Реєстрація</router-link>
      </template>
      <div v-else class="relative">
        <button type="button" class="flex items-center gap-2 rounded-full border border-border bg-bg-secondary p-1 pr-2 transition hover:border-accent/60" aria-label="Меню користувача" :aria-expanded="isUserMenuOpen" @click="isUserMenuOpen = !isUserMenuOpen">
          <img v-if="avatarUrl" :src="avatarUrl" :alt="authStore.user.displayName" class="h-8 w-8 rounded-full object-cover" />
          <span v-else class="flex h-8 w-8 items-center justify-center rounded-full bg-accent/20 text-sm font-bold text-accent">{{ userInitial }}</span>
          <i class="fa-solid fa-chevron-down text-xs text-text-muted" />
        </button>
        <div v-if="isUserMenuOpen" class="absolute right-0 top-12 z-50 w-52 rounded-xl border border-border bg-bg-secondary p-1.5 shadow-2xl">
          <router-link :to="profilePath" class="user-menu-link" @click="isUserMenuOpen = false"><i class="fa-solid fa-user" /> Мій профіль</router-link>
          <router-link v-if="authStore.user.role === 'admin'" :to="routes.ADMIN" class="user-menu-link" @click="isUserMenuOpen = false"><i class="fa-solid fa-shield-halved" /> Адмінка</router-link>
          <button type="button" class="user-menu-link w-full text-left text-red-400 hover:bg-red-500/10" @click="logout"><i class="fa-solid fa-arrow-right-from-bracket" /> Вийти</button>
        </div>
      </div>
    </div>

    <button type="button" class="ml-2 flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-bg-secondary text-text-secondary transition hover:border-accent hover:text-accent lg:hidden" aria-label="Відкрити меню" :aria-expanded="isDrawerOpen" @click="isDrawerOpen = true"><i class="fa-solid fa-bars" /></button>

    <Teleport to="body">
      <div v-if="isDrawerOpen" class="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm lg:hidden" @click.self="closeMenus">
        <aside class="ml-auto flex h-full w-[min(88vw,360px)] flex-col border-l border-border bg-bg-primary p-5 shadow-2xl">
          <div class="mb-6 flex items-center justify-between"><span class="text-lg font-semibold">Меню</span><button type="button" class="h-9 w-9 rounded-lg text-text-secondary hover:bg-bg-secondary hover:text-text-primary" aria-label="Закрити меню" @click="closeMenus"><i class="fa-solid fa-xmark" /></button></div>
          <div class="flex flex-col gap-1">
            <router-link v-for="link in visibleLinks" :key="link.to" :to="link.to" class="mobile-nav-link" @click="closeMenus"><i :class="link.icon" /> {{ link.label }}</router-link>
            <router-link v-if="authStore.user?.role === 'admin'" :to="routes.ADMIN" class="mobile-nav-link text-accent" @click="closeMenus"><i class="fa-solid fa-shield-halved" /> Адмінка</router-link>
          </div>
          <div class="mt-auto border-t border-border pt-5">
            <template v-if="authStore.user">
              <router-link :to="profilePath" class="mb-2 flex items-center gap-3 rounded-xl p-2 hover:bg-bg-secondary" @click="closeMenus">
                <img v-if="avatarUrl" :src="avatarUrl" :alt="authStore.user.displayName" class="h-10 w-10 rounded-full object-cover" />
                <span v-else class="flex h-10 w-10 items-center justify-center rounded-full bg-accent/20 font-bold text-accent">{{ userInitial }}</span>
                <span class="min-w-0"><strong class="block truncate">{{ authStore.user.displayName }}</strong><small class="text-text-muted">@{{ authStore.user.username }}</small></span>
              </router-link>
              <button type="button" class="mobile-nav-link w-full text-left text-red-400" @click="logout"><i class="fa-solid fa-arrow-right-from-bracket" /> Вийти</button>
            </template>
            <div v-else class="flex gap-2"><router-link :to="routes.LOGIN" class="flex-1 rounded-lg border border-border px-3 py-2 text-center text-sm" @click="closeMenus">Увійти</router-link><router-link :to="routes.REGISTER" class="flex-1 rounded-lg bg-accent px-3 py-2 text-center text-sm font-semibold text-white" @click="closeMenus">Реєстрація</router-link></div>
          </div>
        </aside>
      </div>
    </Teleport>
  </nav>
</template>

<style scoped>
.user-menu-link,
.mobile-nav-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border-radius: 0.5rem;
  padding: 0.625rem 0.75rem;
  font-size: 0.875rem;
  color: var(--color-text-secondary);
  transition: background-color 150ms, color 150ms;
}

.user-menu-link:hover,
.mobile-nav-link:hover {
  background: var(--color-bg-tertiary);
  color: var(--color-text-primary);
}
</style>
