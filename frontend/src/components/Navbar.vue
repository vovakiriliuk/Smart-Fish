<script setup lang="ts">
import { useWindowSize } from '@vueuse/core'
import { NButton, NIcon, NDrawer, NDrawerContent, NMenu } from 'naive-ui'
import {
  LogOutOutline,
  MenuOutline,
  NotificationsOutline,
  PersonOutline,
  SearchOutline,
  ShieldCheckmarkOutline,
} from '@vicons/ionicons5'
import { computed, nextTick, ref, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { headerNavOptions, menuOptions } from '../constants/menuOptions'
import { routes } from '../routes/routes'
import { useNotificationStore } from '../stores/notifications'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const route = useRoute()
const { width } = useWindowSize()
const isActive = ref(false)
const showMobileSearch = ref(false)
const mobileQuery = ref('')
const mobileSearchInputRef = ref<HTMLInputElement | null>(null)
const loggingOut = ref(false)

const notificationStore = useNotificationStore()
const authStore = useAuthStore()

const isAuthenticated = computed(() => Boolean(authStore.token))
const isAdmin = computed(() => authStore.isAdmin)

const userDisplayName = computed(
  () => authStore.user?.displayName || authStore.user?.username || 'Профіль'
)

const userInitial = computed(() => userDisplayName.value[0]?.toUpperCase() || 'U')

const profilePath = computed(() =>
  authStore.user?.username
    ? `/profile/${encodeURIComponent(authStore.user.username)}`
    : routes.HOME
)

const drawerLinks = computed(() =>
  menuOptions.filter((option) => isAuthenticated.value || option.key !== routes.SAVED_POSTS)
)

const handleMenuSelect = (key: string) => {
  isActive.value = false
  router.push(key)
}

const handleLogout = async () => {
  if (loggingOut.value) return
  loggingOut.value = true
  try {
    await authStore.logout()
    isActive.value = false
    router.push(routes.HOME)
  } finally {
    loggingOut.value = false
  }
}

const toggleMobileSearch = async () => {
  showMobileSearch.value = !showMobileSearch.value
  if (showMobileSearch.value) {
    await nextTick()
    mobileSearchInputRef.value?.focus()
  }
}

const submitMobileSearch = () => {
  const trimmed = mobileQuery.value.trim()
  showMobileSearch.value = false
  isActive.value = false
  if (trimmed) {
    router.push({ path: routes.SEARCH, query: { q: trimmed } })
  } else {
    router.push(routes.SEARCH)
  }
}

watch(
  () => route.query.q,
  (newQ) => {
    if (route.path === routes.SEARCH) {
      mobileQuery.value = typeof newQ === 'string' ? newQ : ''
    }
  },
  { immediate: true }
)

onMounted(() => {
  if (authStore.token) {
    notificationStore.startPolling()
    if (!authStore.user?.username) {
      void authStore.fetchCurrentUser()
    }
  }
})

watch(
  () => authStore.token,
  (token) => {
    if (token) {
      notificationStore.startPolling()
      if (!authStore.user?.username) {
        void authStore.fetchCurrentUser()
      }
    } else {
      notificationStore.stopPolling()
      notificationStore.reset()
    }
  }
)

onUnmounted(() => {
  notificationStore.stopPolling()
})
</script>

<template>
  <nav class="shrink-0">
    <div v-if="width > 768" class="flex items-center gap-4 lg:gap-6">
      <ul class="flex items-center gap-1">
        <li v-for="option in headerNavOptions" :key="option.key">
          <router-link
            :to="option.key"
            class="inline-flex items-center rounded-xl px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap"
            :class="
              route.path === option.key
                ? 'bg-accent/15 text-accent font-semibold'
                : 'text-text-secondary hover:bg-bg-tertiary hover:text-text-primary'
            "
          >
            {{ option.label }}
          </router-link>
        </li>
      </ul>

      <div class="flex items-center gap-2.5">
        <router-link
          v-if="isAuthenticated"
          :to="routes.NOTIFICATIONS"
          class="relative inline-flex items-center justify-center rounded-xl p-2 text-text-secondary transition-colors hover:bg-bg-tertiary hover:text-text-primary"
          title="Сповіщення"
        >
          <n-icon size="20">
            <notifications-outline />
          </n-icon>
          <span
            v-if="notificationStore.unreadCount > 0"
            class="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white shadow-sm"
          >
            {{ notificationStore.unreadCount > 99 ? '99+' : notificationStore.unreadCount }}
          </span>
        </router-link>

        <template v-if="isAuthenticated">
          <router-link
            v-if="isAdmin"
            :to="routes.ADMIN"
            class="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm font-semibold transition whitespace-nowrap"
            :class="
              route.path.startsWith(routes.ADMIN)
                ? 'border-accent bg-accent/15 text-accent'
                : 'border-accent/40 bg-accent/10 text-accent hover:border-accent hover:bg-accent/20'
            "
            title="Перейти до адмін-панелі"
          >
            <n-icon size="16">
              <shield-checkmark-outline />
            </n-icon>
            <span>Адмін-панель</span>
          </router-link>

          <router-link
            :to="profilePath"
            class="inline-flex max-w-[180px] items-center gap-2 rounded-xl border border-border bg-bg-secondary px-2.5 py-1.5 text-sm font-semibold text-text-primary transition hover:border-accent hover:text-accent"
            title="Перейти до профілю"
          >
            <img
              v-if="authStore.user?.avatarUrl"
              :src="authStore.user.avatarUrl"
              :alt="userDisplayName"
              class="h-6 w-6 shrink-0 rounded-full object-cover ring-1 ring-border"
            />
            <span
              v-else
              class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-accent to-accent-2 text-xs font-bold text-bg-primary"
            >
              {{ userInitial }}
            </span>
            <span class="truncate">{{ userDisplayName }}</span>
          </router-link>

          <button
            type="button"
            :disabled="loggingOut"
            class="inline-flex items-center gap-1.5 rounded-xl border border-border bg-bg-tertiary px-3 py-1.5 text-sm font-medium text-text-secondary transition hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50 cursor-pointer"
            title="Вийти з акаунта"
            @click="handleLogout"
          >
            <n-icon size="16">
              <log-out-outline />
            </n-icon>
            <span>Вийти</span>
          </button>
        </template>

        <router-link
          v-else
          :to="routes.LOGIN"
          class="inline-flex items-center rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent-2"
        >
          Увійти
        </router-link>
      </div>
    </div>

    <div v-else class="flex items-center gap-2">
      <button
        type="button"
        class="inline-flex items-center justify-center rounded-xl p-2 text-text-secondary transition-colors hover:bg-bg-tertiary hover:text-text-primary cursor-pointer"
        title="Пошук"
        aria-label="Відкрити швидкий пошук"
        @click="toggleMobileSearch"
      >
        <n-icon size="22">
          <search-outline />
        </n-icon>
      </button>

      <router-link
        v-if="isAuthenticated"
        :to="routes.NOTIFICATIONS"
        class="relative inline-flex items-center justify-center rounded-xl p-2 text-text-secondary transition-colors hover:bg-bg-tertiary hover:text-text-primary"
        title="Сповіщення"
      >
        <n-icon size="22">
          <notifications-outline />
        </n-icon>
        <span
          v-if="notificationStore.unreadCount > 0"
          class="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white shadow-sm"
        >
          {{ notificationStore.unreadCount > 99 ? '99+' : notificationStore.unreadCount }}
        </span>
      </router-link>

      <n-button quaternary type="default" @click="isActive = true" class="burger-btn">
        <template #icon>
          <n-icon size="24">
            <menu-outline />
          </n-icon>
        </template>
      </n-button>

      <div
        v-if="showMobileSearch"
        class="fixed inset-x-0 top-16 z-50 border-b border-border bg-bg-secondary p-3 shadow-xl"
      >
        <form class="flex items-center gap-2" @submit.prevent="submitMobileSearch">
          <input
            ref="mobileSearchInputRef"
            v-model="mobileQuery"
            type="search"
            placeholder="Пошук уловів, рибалок, тегів..."
            class="min-w-0 flex-1 rounded-xl border border-border bg-bg-tertiary px-3.5 py-2 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-accent"
          />
          <button
            type="submit"
            class="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent-2 cursor-pointer"
          >
            Знайти
          </button>
        </form>
      </div>

      <n-drawer v-model:show="isActive" :width="280" placement="right">
        <n-drawer-content closable title="Меню">
          <div class="space-y-4">
            <form class="flex gap-2" @submit.prevent="submitMobileSearch">
              <input
                v-model="mobileQuery"
                type="search"
                placeholder="Пошук..."
                aria-label="Мобільний пошук"
                class="min-w-0 flex-1 rounded-xl border border-border bg-bg-tertiary px-3 py-2 text-sm text-text-primary outline-none transition placeholder:text-text-muted focus:border-accent"
              />
              <button
                type="submit"
                aria-label="Шукати"
                class="inline-flex items-center justify-center rounded-xl bg-accent px-3 py-2 text-white transition hover:bg-accent-2 cursor-pointer"
              >
                <n-icon size="18">
                  <search-outline />
                </n-icon>
              </button>
            </form>

            <div
              v-if="isAuthenticated"
              class="rounded-2xl border border-border bg-bg-primary p-3 space-y-2.5"
            >
              <router-link
                :to="profilePath"
                class="flex items-center gap-3 transition hover:text-accent"
                @click="isActive = false"
              >
                <img
                  v-if="authStore.user?.avatarUrl"
                  :src="authStore.user.avatarUrl"
                  :alt="userDisplayName"
                  class="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-border"
                />
                <span
                  v-else
                  class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-accent to-accent-2 text-sm font-bold text-bg-primary"
                >
                  {{ userInitial }}
                </span>
                <div class="min-w-0">
                  <div class="truncate text-sm font-semibold text-text-primary">
                    {{ userDisplayName }}
                  </div>
                  <div v-if="authStore.user?.username" class="truncate text-xs text-text-muted">
                    @{{ authStore.user.username }}
                  </div>
                </div>
              </router-link>

              <router-link
                v-if="isAdmin"
                :to="routes.ADMIN"
                class="flex w-full items-center justify-center gap-2 rounded-xl border border-accent/40 bg-accent/10 px-3 py-2 text-sm font-semibold text-accent transition hover:bg-accent/20"
                @click="isActive = false"
              >
                <n-icon size="16">
                  <shield-checkmark-outline />
                </n-icon>
                <span>Адмін-панель</span>
              </router-link>

              <button
                type="button"
                :disabled="loggingOut"
                class="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/20 disabled:opacity-50 cursor-pointer"
                @click="handleLogout"
              >
                <n-icon size="16">
                  <log-out-outline />
                </n-icon>
                <span>Вийти</span>
              </button>
            </div>

            <router-link
              v-else
              :to="routes.LOGIN"
              class="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-2"
              @click="isActive = false"
            >
              <n-icon size="18">
                <person-outline />
              </n-icon>
              <span>Увійти</span>
            </router-link>

            <n-menu :options="drawerLinks" @update:value="handleMenuSelect" />
          </div>
        </n-drawer-content>
      </n-drawer>
    </div>
  </nav>
</template>
