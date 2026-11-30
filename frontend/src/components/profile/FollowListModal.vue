<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { NModal, NButton, NSpin, NIcon } from 'naive-ui'
import { PersonOutline } from '@vicons/ionicons5'
import type { FollowUser } from '../../types/interfaces/profile.interface'
import { ProfileService } from '../../services/ProfileService'

const props = defineProps<{
  show: boolean
  username: string
  mode: 'followers' | 'following'
}>()

const emit = defineEmits<{
  (e: 'update:show', v: boolean): void
}>()

const users = ref<FollowUser[]>([])
const loading = ref(false)
const nextCursor = ref<string | null>(null)
const loadingMore = ref(false)
const error = ref('')

const title = computed(() => (props.mode === 'followers' ? 'Читачі' : 'Підписки'))

const load = async () => {
  if (!props.username) return
  loading.value = true
  error.value = ''
  users.value = []
  nextCursor.value = null
  try {
    const res = await (props.mode === 'followers'
      ? ProfileService.getFollowers(props.username)
      : ProfileService.getFollowing(props.username))
    const payload = res.data as any
    users.value = payload.data ?? payload.users ?? (Array.isArray(payload) ? payload : [])
    nextCursor.value = payload.meta?.nextCursor ?? payload.nextCursor ?? null
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Не вдалося завантажити список.'
  } finally {
    loading.value = false
  }
}

const loadMore = async () => {
  if (!nextCursor.value || loadingMore.value) return
  loadingMore.value = true
  try {
    const res = await (props.mode === 'followers'
      ? ProfileService.getFollowers(props.username, nextCursor.value)
      : ProfileService.getFollowing(props.username, nextCursor.value))
    const payload = res.data as any
    users.value.push(...(payload.data ?? payload.users ?? (Array.isArray(payload) ? payload : [])))
    nextCursor.value = payload.meta?.nextCursor ?? payload.nextCursor ?? null
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Не вдалося завантажити список.'
  } finally {
    loadingMore.value = false
  }
}

watch(
  () => [props.show, props.username, props.mode] as const,
  ([isShown]) => {
    if (isShown) {
      void load()
    }
  },
  { immediate: true }
)

const handleShow = (v: boolean) => {
  emit('update:show', v)
}
</script>

<template>
  <n-modal :show="show" preset="card" :title="title" class="max-w-md" @update:show="handleShow">
    <div class="min-h-[200px]">
      <div v-if="loading" class="flex justify-center py-10">
        <n-spin size="medium" />
      </div>

      <p v-else-if="error" class="py-10 text-center text-red-400 text-sm">{{ error }}</p>

      <div v-else-if="users.length === 0" class="py-10 text-center text-text-secondary text-sm">
        Список порожній
      </div>

      <ul v-else class="space-y-3">
        <li v-for="u in users" :key="u._id ?? u.id ?? u.username">
          <router-link
            :to="`/profile/${encodeURIComponent(u.username)}`"
            class="flex items-center gap-3 rounded-xl p-2 hover:bg-bg-tertiary transition"
            @click="emit('update:show', false)"
          >
            <div
              class="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-bg-tertiary ring-2 ring-border"
            >
              <img
                v-if="u.avatarUrl"
                :src="u.avatarUrl"
                :alt="u.displayName"
                class="h-full w-full object-cover"
              />
              <div v-else class="flex h-full w-full items-center justify-center text-text-muted">
                <n-icon size="18"><person-outline /></n-icon>
              </div>
            </div>
            <div class="min-w-0">
              <p class="font-semibold text-text-primary truncate">
                {{ u.displayName || u.username }}
              </p>
              <p class="text-xs text-text-secondary truncate">@{{ u.username }}</p>
            </div>
          </router-link>
        </li>
      </ul>

      <div v-if="nextCursor" class="pt-4 text-center">
        <n-button size="small" secondary :loading="loadingMore" @click="loadMore">
          Показати ще
        </n-button>
      </div>
    </div>
  </n-modal>
</template>
