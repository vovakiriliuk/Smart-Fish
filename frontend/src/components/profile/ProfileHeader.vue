<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, NTag, NIcon, useMessage } from 'naive-ui'
import { CameraOutline } from '@vicons/ionicons5'
import { routes } from '../../routes/routes'
import type { UserProfile } from '../../types/interfaces/profile.interface'
import { ProfileService } from '../../services/ProfileService'
import { useAuthStore } from '../../stores/auth'

const props = defineProps<{
  profile: UserProfile
  isOwner: boolean
}>()

const emit = defineEmits<{
  (e: 'edit'): void
  (e: 'openSaved'): void
  (e: 'followChanged', payload: { isFollowing: boolean; delta: number }): void
}>()

const router = useRouter()
const authStore = useAuthStore()
const message = useMessage()

const following = ref(props.profile.isFollowing ?? false)
const followLoading = ref(false)
const avatarUploading = ref(false)
const coverUploading = ref(false)

watch(
  () => props.profile.isFollowing,
  (value) => {
    if (typeof value === 'boolean') following.value = value
  }
)

watch(
  () => props.profile.username,
  () => {
    following.value = props.profile.isFollowing ?? false
  }
)

const toggleFollow = async () => {
  if (!authStore.token) return
  followLoading.value = true
  const wasFollowing = following.value

  following.value = !wasFollowing
  emit('followChanged', { isFollowing: following.value, delta: wasFollowing ? -1 : 1 })

  try {
    if (wasFollowing) {
      await ProfileService.unfollow(props.profile.username)
    } else {
      await ProfileService.follow(props.profile.username)
    }
  } catch {
    following.value = wasFollowing
    emit('followChanged', { isFollowing: wasFollowing, delta: wasFollowing ? 1 : -1 })
    message.error('Не вдалося виконати дію')
  } finally {
    followLoading.value = false
  }
}

const triggerAvatarUpload = () => {
  document.getElementById('avatar-upload')?.click()
}

const triggerCoverUpload = () => {
  document.getElementById('cover-upload')?.click()
}

const handleAvatarUpload = async (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  avatarUploading.value = true
  try {
    await ProfileService.uploadAvatar(file)
    message.success('Аватар оновлено')
    window.location.reload()
  } catch {
    message.error('Не вдалося завантажити аватар')
  } finally {
    avatarUploading.value = false
    ;(e.target as HTMLInputElement).value = ''
  }
}

const handleCoverUpload = async (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  coverUploading.value = true
  try {
    await ProfileService.uploadCover(file)
    message.success('Обкладинку оновлено')
    window.location.reload()
  } catch {
    message.error('Не вдалося завантажити обкладинку')
  } finally {
    coverUploading.value = false
    ;(e.target as HTMLInputElement).value = ''
  }
}
</script>

<template>
  <div class="relative overflow-hidden rounded-2xl border border-border bg-bg-secondary">
    <div class="h-48 w-full bg-bg-tertiary sm:h-64 relative group">
      <img
        v-if="profile.coverUrl"
        :src="profile.coverUrl"
        alt="Cover"
        class="h-full w-full object-cover"
      />
      <div v-else class="h-full w-full bg-gradient-to-r from-accent/20 to-accent-2/20" />

      <button
        v-if="isOwner"
        type="button"
        class="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition cursor-pointer"
        :class="{ 'opacity-100': coverUploading }"
        @click="triggerCoverUpload"
      >
        <n-icon size="28" class="text-white">
          <camera-outline />
        </n-icon>
      </button>
      <input
        id="cover-upload"
        type="file"
        accept="image/*"
        class="hidden"
        @change="handleCoverUpload"
      />
    </div>

    <div class="relative px-6 pb-6 pt-4 sm:px-8">
      <div
        class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 -mt-16 sm:-mt-20 mb-4"
      >
        <div class="relative h-24 w-24 sm:h-32 sm:w-32 group flex-shrink-0">
          <div
            class="h-full w-full rounded-full border-4 border-bg-secondary bg-bg-tertiary overflow-hidden shadow-xl"
          >
            <img
              v-if="profile.avatarUrl"
              :src="profile.avatarUrl"
              :alt="profile.displayName"
              class="h-full w-full object-cover"
            />
            <div
              v-else
              class="flex h-full w-full items-center justify-center text-3xl font-bold text-accent"
            >
              <i class="fa-solid fa-user" />
            </div>
          </div>

          <button
            v-if="isOwner"
            type="button"
            class="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition cursor-pointer"
            :class="{ 'opacity-100': avatarUploading }"
            @click="triggerAvatarUpload"
          >
            <n-icon size="22" class="text-white">
              <camera-outline />
            </n-icon>
          </button>
          <input
            id="avatar-upload"
            type="file"
            accept="image/*"
            class="hidden"
            @change="handleAvatarUpload"
          />
        </div>

        <div class="mt-2 sm:mt-0 flex flex-wrap gap-2">
          <template v-if="isOwner">
            <n-button type="primary" @click="router.push(routes.CREATE_POST)">
              <template #icon><i class="fa-solid fa-plus" /></template>
              Створити пост
            </n-button>

            <n-button secondary @click="emit('openSaved')">
              <template #icon><i class="fa-regular fa-bookmark" /></template>
              Збережені
            </n-button>

            <n-button
              v-if="authStore.isAdmin"
              type="info"
              secondary
              @click="router.push(routes.ADMIN)"
            >
              <template #icon><i class="fa-solid fa-shield-halved" /></template>
              Адмін-панель
            </n-button>

            <n-button type="primary" secondary @click="emit('edit')">
              <template #icon><i class="fa-solid fa-pen-to-square" /></template>
              Редагувати профіль
            </n-button>
          </template>

          <n-button
            v-else-if="authStore.token"
            :type="following ? 'default' : 'primary'"
            :loading="followLoading"
            @click="toggleFollow"
          >
            {{ following ? 'Відписатись' : 'Підписатись' }}
          </n-button>
        </div>
      </div>

      <div class="space-y-3">
        <div>
          <h1 class="text-2xl font-bold text-text-primary sm:text-3xl">
            {{ profile.displayName }}
          </h1>
          <p class="text-sm text-text-secondary">@{{ profile.username }}</p>
        </div>

        <p v-if="profile.bio" class="text-sm leading-relaxed text-text-primary max-w-2xl">
          {{ profile.bio }}
        </p>

        <div class="flex flex-wrap gap-2 pt-2">
          <n-tag v-if="profile.experienceLevel" type="info" size="small" round>
            <template #icon><i class="fa-solid fa-award" /></template>
            {{ profile.experienceLevel }}
          </n-tag>
          <n-tag v-if="profile.favoriteFishingType" type="success" size="small" round>
            <template #icon><i class="fa-solid fa-fish" /></template>
            {{ profile.favoriteFishingType }}
          </n-tag>
        </div>
      </div>
    </div>
  </div>
</template>
