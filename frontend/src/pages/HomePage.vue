<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { NButton, NSpin } from 'naive-ui'
import { useRouter, useRoute } from 'vue-router'
import { routes } from '../routes/routes'
import { useFeed, type FeedTab } from '../composables/useFeed'
import { useAuthStore } from '../stores/auth'
import PostCard from '../components/PostCard.vue'
import FeedTabs from '../components/feed/FeedTabs.vue'
import FeedFilterBar from '../components/feed/FeedFilterBar.vue'
import PopularTagsWidget from '../components/tags/PopularTagsWidget.vue'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const { posts, loading, loadingMore, error, nextCursor, fetchFeed } = useFeed()

const activeTab = ref<FeedTab>('popular')
const selectedSpecies = ref<string>('')
const selectedMethod = ref<string>('')

const isAuthenticated = computed(() => {
  const token = authStore.token || localStorage.getItem('token')
  return Boolean(token && token !== 'null' && token !== 'undefined')
})

const hasActiveFilters = computed(() => Boolean(selectedSpecies.value || selectedMethod.value))

const syncStateFromRoute = () => {
  if (route.path === routes.FOLLOWING || route.path === '/following') {
    activeTab.value = 'following'
  } else if (route.query.tab === 'latest') {
    activeTab.value = 'latest'
  } else if (route.query.tab === 'following') {
    activeTab.value = 'following'
  } else {
    activeTab.value = 'popular'
  }

  selectedSpecies.value = typeof route.query.species === 'string' ? route.query.species : ''
  selectedMethod.value = typeof route.query.method === 'string' ? route.query.method : ''
}

const loadCurrentFeed = () => {
  fetchFeed(
    {
      tab: activeTab.value,
      species: selectedSpecies.value,
      method: selectedMethod.value,
      cursor: null,
    },
    false
  )
}

watch(
  () => [route.path, route.query.tab, route.query.species, route.query.method],
  () => {
    syncStateFromRoute()
    loadCurrentFeed()
  },
  { immediate: true }
)

const updateRoute = (tab: FeedTab, species: string, method: string) => {
  const query: Record<string, string | undefined> = {}

  if (tab === 'following') {
    if (species) query.species = species
    if (method) query.method = method
    router.push({ path: routes.FOLLOWING, query })
    return
  }

  if (tab === 'latest') {
    query.tab = 'latest'
  }
  if (species) query.species = species
  if (method) query.method = method

  router.push({ path: routes.HOME, query })
}

const handleTabChange = (newTab: FeedTab) => {
  if (newTab === activeTab.value) return

  if (newTab === 'following' && !isAuthenticated.value) {
    router.push({
      path: routes.LOGIN,
      query: { redirect: routes.FOLLOWING },
    })
    return
  }

  activeTab.value = newTab
  updateRoute(newTab, selectedSpecies.value, selectedMethod.value)
}

const handleSpeciesChange = (newSpecies: string) => {
  selectedSpecies.value = newSpecies
  updateRoute(activeTab.value, newSpecies, selectedMethod.value)
}

const handleMethodChange = (newMethod: string) => {
  selectedMethod.value = newMethod
  updateRoute(activeTab.value, selectedSpecies.value, newMethod)
}

const handleResetFilters = () => {
  selectedSpecies.value = ''
  selectedMethod.value = ''
  updateRoute(activeTab.value, '', '')
}

const handleLoadMore = () => {
  if (!nextCursor.value || loadingMore.value) return
  fetchFeed(
    {
      tab: activeTab.value,
      species: selectedSpecies.value,
      method: selectedMethod.value,
      cursor: nextCursor.value,
    },
    true
  )
}

const navigateToLogin = () => {
  router.push(routes.LOGIN)
}

const navigateToRegister = () => {
  router.push(routes.REGISTER)
}

const handlePostUpdate = (index: number, updatedPost: any) => {
  posts.value[index] = updatedPost
}
</script>

<template>
  <main class="relative min-h-screen overflow-hidden bg-bg-primary text-text-primary">
    <div
      class="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-accent/20 blur-[120px]"
    ></div>
    <div
      class="pointer-events-none absolute top-1/3 -right-20 h-96 w-96 rounded-full bg-accent-2/15 blur-[100px]"
    ></div>

    <section class="relative page-container pt-14 pb-16 text-center lg:pt-20 lg:pb-20">
      <div class="mb-3 flex items-center justify-center gap-3 sm:gap-5">
        <i
          class="fa-solid fa-fish-fins text-5xl sm:text-7xl lg:text-8xl bg-gradient-to-r from-accent via-accent-2 to-teal-300 bg-clip-text text-transparent drop-shadow-lg leading-none"
        ></i>
        <h1
          class="text-5xl font-extrabold bg-gradient-to-r from-accent via-accent-2 to-teal-300 bg-clip-text text-transparent sm:text-7xl lg:text-8xl leading-none"
        >
          Smartfish
        </h1>
      </div>

      <p class="mb-6 text-xl font-semibold text-text-primary sm:text-2xl lg:text-3xl">
        Ласкаво просимо!
      </p>

      <p
        class="mx-auto mb-10 max-w-3xl text-base leading-relaxed tracking-wide text-text-secondary sm:text-xl"
        style="font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 400"
      >
        Соціальна платформа для любителів рибалки. Діліться уловами, відмічайте секретні місця на
        карті та спілкуйтеся з рибалками по всій Україні.
      </p>

      <div v-if="!isAuthenticated" class="mb-14 flex flex-wrap justify-center gap-4">
        <n-button
          type="primary"
          size="large"
          class="px-8 font-semibold"
          @click="navigateToRegister"
        >
          Приєднатися
        </n-button>
        <n-button size="large" class="px-8 font-semibold" @click="navigateToLogin">
          Увійти
        </n-button>
      </div>

      <div
        class="mx-auto grid max-w-4xl grid-cols-1 gap-4 rounded-2xl border border-border bg-bg-secondary/60 p-6 backdrop-blur-sm sm:grid-cols-3 sm:gap-6"
      >
        <div class="flex flex-col items-center justify-center">
          <div class="mb-1 flex items-center gap-2 text-accent">
            <i class="fa-solid fa-users text-sm"></i>
            <span class="text-2xl font-extrabold text-text-primary sm:text-3xl">1,200+</span>
          </div>
          <p
            class="text-xs text-text-secondary"
            style="font-family: 'Plus Jakarta Sans', sans-serif"
          >
            Активних рибалок
          </p>
        </div>

        <div
          class="flex flex-col items-center justify-center border-t border-border/60 pt-4 sm:border-t-0 sm:border-x sm:border-border/60 sm:px-4 sm:pt-0"
        >
          <div class="mb-1 flex items-center gap-2 text-accent-2">
            <i class="fa-solid fa-map-location-dot text-sm"></i>
            <span class="text-2xl font-extrabold text-text-primary sm:text-3xl">4,500+</span>
          </div>
          <p
            class="text-xs text-text-secondary"
            style="font-family: 'Plus Jakarta Sans', sans-serif"
          >
            Точок на карті
          </p>
        </div>

        <div
          class="flex flex-col items-center justify-center border-t border-border/60 pt-4 sm:border-t-0 sm:pt-0"
        >
          <div class="mb-1 flex items-center gap-2 text-teal-400">
            <i class="fa-solid fa-fish text-sm"></i>
            <span class="text-2xl font-extrabold text-text-primary sm:text-3xl">12,800+</span>
          </div>
          <p
            class="text-xs text-text-secondary"
            style="font-family: 'Plus Jakarta Sans', sans-serif"
          >
            Зафіксованих уловів
          </p>
        </div>
      </div>
    </section>

    <section class="relative page-container pb-20">
      <div class="mb-12 text-center">
        <h2 class="text-3xl font-bold sm:text-4xl">Можливості платформи</h2>
        <p class="mt-3 text-text-secondary" style="font-family: 'Plus Jakarta Sans', sans-serif">
          Усі необхідні інструменти в одному місці
        </p>
      </div>

      <div class="grid gap-8 md:grid-cols-3">
        <div
          class="rounded-2xl border border-border bg-bg-secondary p-8 transition hover:-translate-y-1 hover:border-accent/60"
        >
          <div
            class="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-accent"
          >
            <i class="fa-solid fa-trophy text-2xl"></i>
          </div>
          <h3 class="mb-3 text-xl font-bold">Діліться уловами</h3>
          <p
            class="text-sm leading-relaxed text-text-secondary"
            style="font-family: 'Plus Jakarta Sans', sans-serif"
          >
            Публікуйте фотографії, вагу, наживку та деталі ваших успішних виловів у загальній
            спільноті.
          </p>
        </div>

        <div
          class="rounded-2xl border border-border bg-bg-secondary p-8 transition hover:-translate-y-1 hover:border-accent/60"
        >
          <div
            class="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-accent"
          >
            <i class="fa-solid fa-map-location-dot text-2xl"></i>
          </div>
          <h3 class="mb-3 text-xl font-bold">Інтерактивна карта</h3>
          <p
            class="text-sm leading-relaxed text-text-secondary"
            style="font-family: 'Plus Jakarta Sans', sans-serif"
          >
            Відмічайте локації вилову на карті. Залишайте точки публічними або приховуйте свої
            приватні місця.
          </p>
        </div>

        <div
          class="rounded-2xl border border-border bg-bg-secondary p-8 transition hover:-translate-y-1 hover:border-accent/60"
        >
          <div
            class="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-accent"
          >
            <i class="fa-solid fa-users text-2xl"></i>
          </div>
          <h3 class="mb-3 text-xl font-bold">Спільнота рибалок</h3>
          <p
            class="text-sm leading-relaxed text-text-secondary"
            style="font-family: 'Plus Jakarta Sans', sans-serif"
          >
            Обговорюйте снасті, залишайте коментарі, ставте вподобайки та підписуйтесь на інших
            рибалок.
          </p>
        </div>
      </div>
    </section>

    <section id="feed" class="relative page-container pb-24">
      <div
        class="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_320px] xl:grid-cols-[1fr_340px]"
      >
        <div>
          <div class="mb-8 flex flex-col gap-6">
            <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h2 class="text-3xl font-bold">Стрічка уловів</h2>
                <p class="text-sm text-text-secondary mt-1">
                  Переглядайте трофеї, фільтруйте за видами риб та снастями
                </p>
              </div>

              <FeedTabs
                :model-value="activeTab"
                :is-authenticated="isAuthenticated"
                @update:model-value="handleTabChange"
              />
            </div>

            <FeedFilterBar
              :species="selectedSpecies"
              :method="selectedMethod"
              @update:species="handleSpeciesChange"
              @update:method="handleMethodChange"
              @reset="handleResetFilters"
            />
          </div>

          <div
            v-if="error"
            class="mb-6 rounded-xl bg-red-500/10 border border-red-500/30 p-4 text-center text-red-400"
          >
            {{ error }}
          </div>

          <div
            v-if="loading"
            class="py-16 flex flex-col items-center justify-center gap-3 text-text-secondary"
          >
            <n-spin size="large" />
            <p class="text-sm">Завантаження стрічки...</p>
          </div>

          <div
            v-else-if="activeTab === 'following' && posts.length === 0 && !hasActiveFilters"
            class="rounded-2xl border border-dashed border-border bg-bg-secondary/40 p-12 text-center"
          >
            <div
              class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10 text-accent text-2xl"
            >
              <i class="fa-solid fa-user-plus"></i>
            </div>
            <h3 class="text-xl font-bold mb-2">У вас ще немає підписок</h3>
            <p class="mx-auto max-w-md text-sm text-text-secondary leading-relaxed mb-6">
              Підписуйтесь на інших рибалок, щоб стежити за їхніми новими уловами, улюбленими
              локаціями та секретами тут.
            </p>
            <n-button type="primary" @click="handleTabChange('popular')">
              Перейти до популярних уловів
            </n-button>
          </div>

          <div
            v-else-if="posts.length === 0 && hasActiveFilters"
            class="rounded-2xl border border-dashed border-border bg-bg-secondary/40 p-12 text-center"
          >
            <div
              class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-400/10 text-teal-400 text-2xl"
            >
              <i class="fa-solid fa-filter-circle-xmark"></i>
            </div>
            <h3 class="text-xl font-bold mb-2">Уловів не знайдено</h3>
            <p class="mx-auto max-w-md text-sm text-text-secondary leading-relaxed mb-6">
              За вибраними фільтрами
              <span v-if="selectedSpecies"
                >вид: <strong>{{ selectedSpecies }}</strong></span
              >
              <span v-if="selectedSpecies && selectedMethod">, </span>
              <span v-if="selectedMethod"
                >метод: <strong>{{ selectedMethod }}</strong></span
              >
              поки немає опублікованих записів.
            </p>
            <n-button type="primary" ghost @click="handleResetFilters">
              Скинути всі фільтри
            </n-button>
          </div>

          <div
            v-else-if="posts.length === 0"
            class="rounded-2xl border border-dashed border-border bg-bg-secondary/40 p-12 text-center"
          >
            <div
              class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10 text-accent text-2xl"
            >
              <i class="fa-solid fa-fish"></i>
            </div>
            <h3 class="text-xl font-bold mb-2">Поки що немає уловів</h3>
            <p class="mx-auto max-w-md text-sm text-text-secondary leading-relaxed mb-6">
              Будьте першим, хто поділиться своїм трофеєм з нашою рибальською спільнотою!
            </p>
            <n-button type="primary" @click="router.push(routes.CREATE_POST)">
              Додати новий улов
            </n-button>
          </div>

          <div v-else class="flex flex-col gap-6">
            <PostCard
              v-for="(post, index) in posts"
              :key="post.id || (post as any)._id"
              :post="post"
              @update:post="handlePostUpdate(index, $event)"
            />

            <div v-if="nextCursor" class="mt-8 flex justify-center">
              <n-button
                type="primary"
                ghost
                size="large"
                :loading="loadingMore"
                :disabled="loadingMore"
                class="px-8"
                @click="handleLoadMore"
              >
                {{ loadingMore ? 'Завантаження...' : 'Завантажити ще' }}
              </n-button>
            </div>
          </div>
        </div>

        <div class="lg:sticky lg:top-24">
          <PopularTagsWidget />
        </div>
      </div>
    </section>
  </main>
</template>
