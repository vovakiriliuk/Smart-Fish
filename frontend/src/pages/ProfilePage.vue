<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { NSpin, NResult, NButton } from 'naive-ui';
import type { UserProfile } from '../types/types/profile.type';
import { ProfileService } from '../services/ProfileService';
import ProfileHeader from '../components/profile/ProfileHeader.vue';
import ProfileStats from '../components/profile/ProfileStats.vue';
import UserPostsGrid from '../components/profile/UserPostsGrid.vue';
import EditProfileModal from '../components/profile/EditProfileModal.vue';

const route = useRoute();
const authStore = useAuthStore();

const profile = ref<UserProfile | null>(null);
const loading = ref(true);
const notFound = ref(false);
const showEditModal = ref(false);

const isOwner = computed(() => {
  if (!authStore.user || !profile.value) return false;
  return authStore.user.username === profile.value.username;
});

const fetchProfile = async () => {
  const username = route.params.username as string;
  if (!username) return;

  loading.value = true;
  notFound.value = false;

  try {
    const response = await ProfileService.getByUsername(username);
    const profileData = response.data as any;
    profile.value = {
      ...profileData,
      stats: { postsCount: 0, followersCount: 0, followingCount: 0, totalLikes: 0 },
    };

    const statsResponse = await ProfileService.getStats(username);
    const stats = statsResponse.data as any;
    if (profile.value) {
      profile.value.stats = {
        postsCount: stats.posts ?? stats.postsCount ?? 0,
        followersCount: stats.followers ?? stats.followersCount ?? 0,
        followingCount: stats.following ?? stats.followingCount ?? 0,
        totalLikes: stats.totalLikes ?? 0,
      };
    }
  } catch {
    notFound.value = true;
  } finally {
    loading.value = false;
  }
};

watch(() => route.params.username, fetchProfile, { immediate: true });

const handleProfileUpdated = (updatedProfile: UserProfile) => {
  profile.value = { ...profile.value, ...updatedProfile } as UserProfile;
};

const handleFollowChanged = (payload: { isFollowing: boolean; delta: number }) => {
  if (!profile.value) return;
  profile.value.isFollowing = payload.isFollowing;
  profile.value.stats = {
    ...profile.value.stats,
    followersCount: profile.value.stats.followersCount + payload.delta,
  };
};
</script>

<template>
  <main class="min-h-screen bg-bg-primary text-text-primary px-4 py-8 sm:px-6 lg:px-8">
    <div class="mx-auto max-w-5xl space-y-6">
      <div v-if="loading" class="flex min-h-[400px] items-center justify-center">
        <n-spin size="large" />
      </div>

      <div v-else-if="notFound || !profile" class="py-16 text-center">
        <n-result status="404" title="Користувача не знайдено" description="На жаль, профілю з таким ім'ям користувача не існує.">
          <template #footer>
            <router-link to="/">
              <n-button type="primary">На головну</n-button>
            </router-link>
          </template>
        </n-result>
      </div>

      <template v-else>
        <ProfileHeader
          :profile="profile"
          :is-owner="isOwner"
          @edit="showEditModal = true"
          @follow-changed="handleFollowChanged"
        />

        <ProfileStats
          :stats="profile.stats"
          :username="profile.username"
        />

        <UserPostsGrid :username="profile.username" />

        <EditProfileModal
          v-if="isOwner"
          v-model:show="showEditModal"
          :profile="profile"
          @updated="handleProfileUpdated"
        />
      </template>
    </div>
  </main>
</template>
