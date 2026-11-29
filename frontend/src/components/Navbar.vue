<script setup>
import { useWindowSize } from '@vueuse/core'
import { NButton, NIcon, NDrawer, NDrawerContent, NMenu } from 'naive-ui'
import { MenuOutline, NotificationsOutline } from '@vicons/ionicons5'
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { menuOptions } from '../constants/menuOptions'
import { useNotificationStore } from '../stores/notifications'
import { useAuthStore } from '../stores/auth'

const { width } = useWindowSize()
const isActive = ref(false)
const notificationStore = useNotificationStore()
const authStore = useAuthStore()

const burgerLinks = menuOptions.slice(0, 4)

const handleMenuSelect = () => {
  isActive.value = false
}

onMounted(() => {
  if (authStore.token) {
    notificationStore.startPolling()
  }
})

watch(
  () => authStore.token,
  (token) => {
    if (token) {
      notificationStore.startPolling()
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
  <nav>
    <div v-if="width > 768" class="flex items-center gap-10">
      <ul class="flex gap-4">
        <li
          v-for="option in menuOptions.slice(0, 3)"
          :key="option.key"
          class="hover:text-text-accent transition-colors duration-400 cursor-pointer text-[16px]"
        >
          <router-link :to="option.key">{{ option.label }}</router-link>
        </li>
      </ul>

      <div class="flex items-center gap-4">
        <router-link
          to="/notifications"
          class="relative inline-flex items-center justify-center p-2 text-text-secondary hover:text-text-primary transition-colors"
          title="Сповіщення"
        >
          <n-icon size="22">
            <notifications-outline />
          </n-icon>
          <span
            v-if="notificationStore.unreadCount > 0"
            class="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white leading-none shadow-sm"
          >
            {{ notificationStore.unreadCount > 99 ? '99+' : notificationStore.unreadCount }}
          </span>
        </router-link>

        <router-link
          to="/login"
          class="bg-bg-accent text-text-primary hover:bg-bg-primary hover:text-text-accent transition-colors duration-400 py-2 px-4 rounded-md cursor-pointer text-[16px]"
        >
          Login
        </router-link>
      </div>
    </div>

    <div v-else class="flex items-center gap-3">
      <router-link
        to="/notifications"
        class="relative inline-flex items-center justify-center p-2 text-text-secondary hover:text-text-primary transition-colors"
        title="Сповіщення"
      >
        <n-icon size="22">
          <notifications-outline />
        </n-icon>
        <span
          v-if="notificationStore.unreadCount > 0"
          class="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white leading-none shadow-sm"
        >
          {{ notificationStore.unreadCount > 99 ? '99+' : notificationStore.unreadCount }}
        </span>
      </router-link>

      <n-button quirks type="text" @click="isActive = true" class="burger-btn">
        <template #icon>
          <n-icon size="24">
            <menu-outline />
          </n-icon>
        </template>
      </n-button>

      <n-drawer v-model:show="isActive" :width="280" placement="right">
        <n-drawer-content closable>
          <n-menu
            :options="burgerLinks"
            @update:value="handleMenuSelect"
          />
        </n-drawer-content>
      </n-drawer>
    </div>
  </nav>
</template>
