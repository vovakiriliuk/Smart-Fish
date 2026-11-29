<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, NSpin, NIcon } from 'naive-ui'
import {
  Heart,
  ChatbubbleOutline,
  PersonAddOutline,
  BookmarkOutline,
  NotificationsOutline,
  CheckmarkDoneOutline,
  PersonOutline,
} from '@vicons/ionicons5'
import { useNotificationStore } from '../stores/notifications'
import { formatCommentDate } from '../utils/date'
import type { NotificationItem } from '../types/types/notification.type'

const router = useRouter()
const notificationStore = useNotificationStore()

const isItemRead = (item: NotificationItem): boolean => {
  return item.isRead === true || item.read === true
}

const unreadCount = computed(() => {
  if (notificationStore.unreadCount > 0) {
    return notificationStore.unreadCount
  }
  return notificationStore.notifications.filter((n) => !isItemRead(n)).length
})

const getSender = (item: NotificationItem) => {
  return item.sender || item.actor || item.user || null
}

const getSenderName = (item: NotificationItem): string => {
  const sender = getSender(item)
  return sender?.displayName || sender?.username || 'Користувач'
}

const getSenderAvatar = (item: NotificationItem): string | undefined => {
  const sender = getSender(item)
  return sender?.avatar || sender?.avatarUrl || undefined
}

const getNotificationMessage = (item: NotificationItem): string => {
  if (item.message) return item.message
  const actorName = getSenderName(item)
  switch (item.type) {
    case 'like':
      return `${actorName} уподобав(-ла) ваш допис`
    case 'comment':
      return `${actorName} залишив(-ла) коментар до вашого допису`
    case 'follow':
      return `${actorName} підписався(-лася) на вас`
    case 'bookmark':
      return `${actorName} зберіг(-ла) ваш допис у закладки`
    default:
      return `${actorName} надіслав(-ла) вам сповіщення`
  }
}

const handleNotificationClick = async (item: NotificationItem) => {
  const id = item._id || item.id
  if (!isItemRead(item) && id) {
    await notificationStore.markAsRead(id)
  }

  const postId =
    item.postId ||
    item.post?._id ||
    item.post?.id ||
    (item.targetType === 'post' ? item.targetId : null)

  if (postId) {
    router.push(`/post/${postId}`)
    return
  }

  const sender = getSender(item)
  const username =
    sender?.username ||
    item.userId ||
    (item.targetType === 'user' ? item.targetId : null)

  if (username) {
    router.push(`/profile/${username}`)
  }
}

const handleSenderClick = (item: NotificationItem) => {
  const sender = getSender(item)
  if (sender?.username) {
    router.push(`/profile/${sender.username}`)
  }
}

onMounted(() => {
  notificationStore.fetchNotifications()
  notificationStore.fetchUnreadCount()
})
</script>

<template>
  <main class="min-h-screen bg-bg-primary px-4 py-8 text-text-primary sm:px-6 lg:px-8">
    <div class="mx-auto max-w-3xl space-y-6">
      <div class="flex flex-col gap-4 rounded-2xl border border-border bg-bg-secondary p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="text-2xl font-bold text-text-primary sm:text-3xl">Сповіщення</h1>
          <p class="mt-1 text-sm text-text-secondary">
            Непрочитаних: {{ unreadCount }}
          </p>
        </div>

        <n-button
          secondary
          size="medium"
          :disabled="unreadCount === 0 || notificationStore.loading"
          @click="notificationStore.markAllAsRead"
        >
          <template #icon>
            <n-icon><CheckmarkDoneOutline /></n-icon>
          </template>
          Позначити всі як прочитані
        </n-button>
      </div>

      <div v-if="notificationStore.loading" class="py-16 text-center">
        <n-spin size="large" />
      </div>

      <div
        v-else-if="notificationStore.error"
        class="rounded-2xl border border-border bg-bg-secondary p-8 text-center space-y-4"
      >
        <p class="text-text-secondary">{{ notificationStore.error }}</p>
        <n-button type="primary" @click="notificationStore.fetchNotifications()">
          Повторити
        </n-button>
      </div>

      <div
        v-else-if="notificationStore.notifications.length === 0"
        class="rounded-2xl border border-border bg-bg-secondary p-12 text-center space-y-3"
      >
        <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-bg-tertiary text-text-muted">
          <n-icon size="28">
            <NotificationsOutline />
          </n-icon>
        </div>
        <h3 class="text-lg font-medium text-text-primary">Немає сповіщень</h3>
        <p class="text-sm text-text-secondary">У вас наразі немає нових або минулих сповіщень</p>
      </div>

      <div v-else class="space-y-3">
        <article
          v-for="item in notificationStore.notifications"
          :key="item._id || item.id"
          :class="[
            'flex items-start gap-4 rounded-xl border p-4 transition cursor-pointer',
            !isItemRead(item)
              ? 'border-accent/50 bg-accent/5 hover:bg-accent/10'
              : 'border-border bg-bg-secondary hover:border-accent/40 hover:bg-bg-tertiary/40',
          ]"
          @click="handleNotificationClick(item)"
        >
          <div class="relative shrink-0" @click.stop="handleSenderClick(item)">
            <img
              v-if="getSenderAvatar(item)"
              :src="getSenderAvatar(item)"
              :alt="getSenderName(item)"
              class="h-11 w-11 rounded-full object-cover ring-2 ring-border hover:opacity-80 transition"
            />
            <div
              v-else
              class="flex h-11 w-11 items-center justify-center rounded-full bg-bg-tertiary text-text-muted ring-2 ring-border hover:opacity-80 transition"
            >
              <n-icon size="22">
                <PersonOutline />
              </n-icon>
            </div>

            <span
              v-if="item.type === 'like'"
              class="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500/20 text-red-400 ring-2 ring-bg-secondary"
            >
              <n-icon size="12"><Heart /></n-icon>
            </span>
            <span
              v-else-if="item.type === 'comment'"
              class="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500/20 text-blue-400 ring-2 ring-bg-secondary"
            >
              <n-icon size="12"><ChatbubbleOutline /></n-icon>
            </span>
            <span
              v-else-if="item.type === 'follow'"
              class="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-green-500/20 text-green-400 ring-2 ring-bg-secondary"
            >
              <n-icon size="12"><PersonAddOutline /></n-icon>
            </span>
            <span
              v-else-if="item.type === 'bookmark'"
              class="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500/20 text-amber-400 ring-2 ring-bg-secondary"
            >
              <n-icon size="12"><BookmarkOutline /></n-icon>
            </span>
            <span
              v-else
              class="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent/20 text-accent ring-2 ring-bg-secondary"
            >
              <n-icon size="12"><NotificationsOutline /></n-icon>
            </span>
          </div>

          <div class="min-w-0 flex-1 space-y-1">
            <p class="text-sm font-medium text-text-primary leading-snug">
              {{ getNotificationMessage(item) }}
            </p>
            <p class="text-xs text-text-muted">
              {{ formatCommentDate(item.createdAt) }}
            </p>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <span
              v-if="!isItemRead(item)"
              class="h-2.5 w-2.5 rounded-full bg-accent"
              title="Непрочитано"
            />
          </div>
        </article>

        <div v-if="notificationStore.nextCursor" class="pt-4 text-center">
          <n-button
            round
            secondary
            :loading="notificationStore.loadingMore"
            @click="notificationStore.loadMore"
          >
            Завантажити ще
          </n-button>
        </div>
      </div>
    </div>
  </main>
</template>
