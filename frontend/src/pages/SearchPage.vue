<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { NButton, NPagination, NSpin } from 'naive-ui'
import {
  MIN_SEARCH_QUERY_LENGTH,
  SEARCH_DEBOUNCE_MS,
  SEARCH_FILTER_TYPES,
  SEARCH_PAGE_LIMIT,
  SEARCH_TABS,
} from '../constants/search.constants'
import { routes } from '../routes/routes'
import { SearchService } from '../services/SearchService'
import type { Post } from '../types/post'
import type { SearchFilterType } from '../types/types/search.type'
import type {
  GlobalSearchResponse,
  SearchTagItem,
  SearchUserItem,
} from '../types/interfaces/search.interface'
import PostCard from '../components/PostCard.vue'
import PopularTagsWidget from '../components/tags/PopularTagsWidget.vue'
import { formatTagLabel, getTagSlug } from '../utils/tag'

const route = useRoute()
const router = useRouter()

const searchInput = ref('')
const activeType = ref<SearchFilterType>('all')
const currentPage = ref(1)
const loading = ref(false)
const error = ref<string | null>(null)

const posts = ref<Post[]>([])
const users = ref<SearchUserItem[]>([])
const tags = ref<SearchTagItem[]>([])

const postsTotal = ref(0)
const usersTotal = ref(0)
const tagsTotal = ref(0)
const totalPages = ref(0)
const hasSearched = ref(false)

let debounceTimer: ReturnType<typeof setTimeout> | null = null
let requestCounter = 0

const trimmedQuery = computed(() => searchInput.value.trim())
const isQueryTooShort = computed(
  () => trimmedQuery.value.length > 0 && trimmedQuery.value.length < MIN_SEARCH_QUERY_LENGTH
)

const totalFoundCount = computed(() => {
  if (activeType.value === 'posts') return postsTotal.value
  if (activeType.value === 'users') return usersTotal.value
  if (activeType.value === 'tags') return tagsTotal.value
  return postsTotal.value + usersTotal.value + tagsTotal.value
})

const hasAnyResults = computed(() => {
  if (activeType.value === 'posts') return posts.value.length > 0
  if (activeType.value === 'users') return users.value.length > 0
  if (activeType.value === 'tags') return tags.value.length > 0
  return posts.value.length > 0 || users.value.length > 0 || tags.value.length > 0
})

const parseRouteType = (rawType: unknown): SearchFilterType => {
  if (typeof rawType === 'string' && SEARCH_FILTER_TYPES.includes(rawType as SearchFilterType)) {
    return rawType as SearchFilterType
  }
  return 'all'
}

const parseRoutePage = (rawPage: unknown): number => {
  const parsed = Number(rawPage)
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1
}

const resetResults = () => {
  posts.value = []
  users.value = []
  tags.value = []
  postsTotal.value = 0
  usersTotal.value = 0
  tagsTotal.value = 0
  totalPages.value = 0
}

const applyResponse = (data: GlobalSearchResponse) => {
  posts.value = data.posts?.data ?? []
  users.value = data.users?.data ?? []
  tags.value = data.tags?.data ?? []

  postsTotal.value = data.posts?.meta?.total ?? posts.value.length
  usersTotal.value = data.users?.meta?.total ?? users.value.length
  tagsTotal.value = data.tags?.meta?.total ?? tags.value.length

  if (activeType.value === 'posts') {
    totalPages.value = data.posts?.meta?.totalPages ?? 0
  } else if (activeType.value === 'users') {
    totalPages.value = data.users?.meta?.totalPages ?? 0
  } else if (activeType.value === 'tags') {
    totalPages.value = data.tags?.meta?.totalPages ?? 0
  } else {
    totalPages.value = data.meta?.totalPages ?? 0
  }
}

const executeSearch = async (q: string, type: SearchFilterType, page: number) => {
  const clean = q.trim()
  if (clean.length < MIN_SEARCH_QUERY_LENGTH) {
    loading.value = false
    error.value = null
    hasSearched.value = false
    resetResults()
    return
  }

  const currentRequest = ++requestCounter
  loading.value = true
  error.value = null

  try {
    const response = await SearchService.search({
      q: clean,
      type,
      page,
      limit: SEARCH_PAGE_LIMIT,
    })

    if (currentRequest !== requestCounter) return

    applyResponse(response.data)
    hasSearched.value = true
  } catch (err: any) {
    if (currentRequest !== requestCounter) return
    const msg = err?.response?.data?.message
    error.value = Array.isArray(msg)
      ? msg[0]
      : msg || 'Не вдалося виконати пошук. Спробуйте ще раз.'
    resetResults()
  } finally {
    if (currentRequest === requestCounter) {
      loading.value = false
    }
  }
}

const syncUrlQuery = (q: string, type: SearchFilterType, page: number, replace = false) => {
  const clean = q.trim()
  const nextQuery: Record<string, string> = {}

  if (clean) {
    nextQuery.q = clean
  }
  if (type !== 'all' || clean) {
    nextQuery.type = type
  }
  if (page > 1) {
    nextQuery.page = String(page)
  }

  const currentQ = typeof route.query.q === 'string' ? route.query.q : ''
  const currentType = typeof route.query.type === 'string' ? route.query.type : ''
  const currentP = typeof route.query.page === 'string' ? route.query.page : ''

  if (
    currentQ === (nextQuery.q ?? '') &&
    currentType === (nextQuery.type ?? '') &&
    currentP === (nextQuery.page ?? '')
  ) {
    return
  }

  const navMethod = replace ? router.replace : router.push
  void navMethod({ path: routes.SEARCH, query: nextQuery })
}

const handleInputChange = () => {
  if (debounceTimer) clearTimeout(debounceTimer)

  debounceTimer = setTimeout(() => {
    currentPage.value = 1
    syncUrlQuery(searchInput.value, activeType.value, 1, true)
  }, SEARCH_DEBOUNCE_MS)
}

const handleImmediateSubmit = () => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }
  currentPage.value = 1
  const clean = searchInput.value.trim()
  const routeQ = typeof route.query.q === 'string' ? route.query.q.trim() : ''
  const routeType = parseRouteType(route.query.type)
  const routePage = parseRoutePage(route.query.page)

  if (clean === routeQ && activeType.value === routeType && routePage === 1) {
    void executeSearch(clean, activeType.value, 1)
  } else {
    syncUrlQuery(clean, activeType.value, 1, false)
  }
}

const clearSearch = () => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }
  searchInput.value = ''
  currentPage.value = 1
  resetResults()
  hasSearched.value = false
  error.value = null
  syncUrlQuery('', activeType.value, 1, true)
}

const selectTab = (tab: SearchFilterType) => {
  if (tab === activeType.value) return
  activeType.value = tab
  currentPage.value = 1
  syncUrlQuery(searchInput.value, tab, 1, false)
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  syncUrlQuery(searchInput.value, activeType.value, page, false)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const handlePostUpdate = (index: number, updatedPost: Post) => {
  posts.value[index] = updatedPost
}

const tabBadgeCount = (tabKey: SearchFilterType): number | null => {
  if (!hasSearched.value || loading.value) return null
  if (tabKey === 'posts' && (activeType.value === 'all' || activeType.value === 'posts')) {
    return postsTotal.value
  }
  if (tabKey === 'users' && (activeType.value === 'all' || activeType.value === 'users')) {
    return usersTotal.value
  }
  if (tabKey === 'tags' && (activeType.value === 'all' || activeType.value === 'tags')) {
    return tagsTotal.value
  }
  return null
}

watch(
  () => [route.query.q, route.query.type, route.query.page] as const,
  ([newQ, newType, newPage]) => {
    const qStr = typeof newQ === 'string' ? newQ : ''
    const parsedType = parseRouteType(newType)
    const parsedPage = parseRoutePage(newPage)

    if (searchInput.value.trim() !== qStr.trim()) {
      searchInput.value = qStr
    }
    activeType.value = parsedType
    currentPage.value = parsedPage

    void executeSearch(qStr, parsedType, parsedPage)
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  if (debounceTimer) clearTimeout(debounceTimer)
})
</script>

<template>
  <main class="min-h-screen bg-bg-primary py-8 text-text-primary">
    <div class="content-container space-y-6">
      <section class="rounded-3xl border border-border bg-bg-secondary p-6 shadow-xl sm:p-10">
        <p class="text-sm font-semibold uppercase tracking-widest text-accent">SmartFish</p>
        <h1 class="mt-2 text-2xl font-bold sm:text-3xl">Пошук</h1>
        <p class="mt-2 text-sm text-text-secondary">
          Знайдіть публікації, рибалок та хештеги по всій спільноті.
        </p>

        <form class="mt-6 flex flex-col gap-3 sm:flex-row" @submit.prevent="handleImmediateSubmit">
          <label class="sr-only" for="search-query">Пошуковий запит</label>
          <div class="relative min-w-0 flex-1">
            <i
              class="fa-solid fa-magnifying-glass pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-muted"
            ></i>
            <input
              id="search-query"
              v-model="searchInput"
              type="text"
              placeholder="Наприклад, щука, спінінг або нікнейм рибалки"
              class="w-full rounded-xl border border-border bg-bg-tertiary py-3 pl-11 pr-10 text-text-primary outline-none transition placeholder:text-text-muted focus:border-accent"
              @input="handleInputChange"
            />
            <button
              v-if="searchInput"
              type="button"
              aria-label="Очистити пошук"
              class="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-text-muted transition hover:text-text-primary cursor-pointer"
              @click="clearSearch"
            >
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
          <button
            type="submit"
            class="rounded-xl bg-accent px-5 py-3 font-semibold text-white transition hover:bg-accent-2 cursor-pointer"
          >
            Знайти
          </button>
        </form>

        <div class="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div
            class="inline-flex max-w-full gap-1 overflow-x-auto rounded-2xl border border-border bg-bg-primary p-1.5 shadow-inner"
          >
            <button
              v-for="tab in SEARCH_TABS"
              :key="tab.key"
              type="button"
              class="flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200 cursor-pointer sm:px-5"
              :class="[
                activeType === tab.key
                  ? 'bg-linear-to-r from-accent to-accent-2 text-bg-primary shadow-sm'
                  : 'text-text-muted hover:bg-bg-tertiary hover:text-text-primary',
              ]"
              @click="selectTab(tab.key)"
            >
              <i :class="tab.icon" class="text-xs"></i>
              <span>{{ tab.label }}</span>
              <span
                v-if="tabBadgeCount(tab.key) !== null"
                class="rounded-full px-1.5 py-0.5 text-[11px] leading-none"
                :class="
                  activeType === tab.key
                    ? 'bg-bg-primary/20 text-bg-primary'
                    : 'bg-bg-tertiary text-text-secondary'
                "
              >
                {{ tabBadgeCount(tab.key) }}
              </span>
            </button>
          </div>

          <p v-if="hasSearched && !loading && !error" class="text-sm text-text-secondary">
            Знайдено: <strong class="text-text-primary">{{ totalFoundCount }}</strong>
          </p>
        </div>

        <router-link
          :to="routes.HOME"
          class="mt-5 inline-block text-sm text-text-secondary hover:text-accent transition"
        >
          ← Повернутися до стрічки
        </router-link>
      </section>

      <div
        v-if="isQueryTooShort"
        class="rounded-2xl border border-dashed border-border bg-bg-secondary/40 p-12 text-center"
      >
        <div
          class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-xl text-accent"
        >
          <i class="fa-solid fa-keyboard"></i>
        </div>
        <h2 class="text-lg font-bold">
          Введіть щонайменше {{ MIN_SEARCH_QUERY_LENGTH }} символи для пошуку
        </h2>
        <p class="mt-1 text-sm text-text-secondary">
          Продовжуйте вводити запит, щоб побачити публікації, користувачів і теги.
        </p>
      </div>

      <div v-else-if="!trimmedQuery" class="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div
          class="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-bg-secondary/40 p-12 text-center"
        >
          <div
            class="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10 text-2xl text-accent"
          >
            <i class="fa-solid fa-magnifying-glass"></i>
          </div>
          <h2 class="text-xl font-bold">Почніть пошук</h2>
          <p class="mt-2 max-w-md text-sm text-text-secondary leading-relaxed">
            Введіть назву риби, методу ловлі, нікнейм рибалки або хештег у поле вище.
          </p>
        </div>

        <PopularTagsWidget />
      </div>

      <div
        v-else-if="loading"
        class="py-16 flex flex-col items-center justify-center gap-3 text-text-secondary"
      >
        <n-spin size="large" />
        <p class="text-sm">Пошук за запитом «{{ trimmedQuery }}»...</p>
      </div>

      <div
        v-else-if="error"
        class="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center space-y-4"
      >
        <p class="text-red-400">{{ error }}</p>
        <n-button type="primary" ghost @click="handleImmediateSubmit">Повторити</n-button>
      </div>

      <div
        v-else-if="hasSearched && !hasAnyResults"
        class="rounded-2xl border border-dashed border-border bg-bg-secondary/40 p-12 text-center"
      >
        <div
          class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10 text-2xl text-accent"
        >
          <i class="fa-solid fa-fish-fins"></i>
        </div>
        <h2 class="text-xl font-bold mb-2">Нічого не знайдено</h2>
        <p class="mx-auto max-w-md text-sm text-text-secondary leading-relaxed">
          За запитом <strong class="text-text-primary">«{{ trimmedQuery }}»</strong> у обраній
          категорії результатів немає. Спробуйте змінити ключові слова або перемкнути вкладку.
        </p>
      </div>

      <div v-else class="space-y-8">
        <section
          v-if="(activeType === 'all' || activeType === 'tags') && tags.length > 0"
          class="space-y-4"
        >
          <div class="flex items-center justify-between">
            <h2 class="flex items-center gap-2 text-lg font-bold">
              <i class="fa-solid fa-hashtag text-accent"></i>
              <span>Теги</span>
              <span class="text-xs font-normal text-text-muted">({{ tagsTotal }})</span>
            </h2>
            <button
              v-if="activeType === 'all' && tagsTotal > tags.length"
              type="button"
              class="text-xs font-medium text-accent hover:underline cursor-pointer"
              @click="selectTab('tags')"
            >
              Переглянути всі →
            </button>
          </div>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <router-link
              v-for="tagItem in tags"
              :key="tagItem.name"
              :to="`/tags/${getTagSlug(tagItem.name)}`"
              class="flex items-center justify-between rounded-2xl border border-border bg-bg-secondary p-4 transition hover:-translate-y-0.5 hover:border-accent/60 hover:bg-bg-tertiary"
            >
              <div class="flex min-w-0 items-center gap-3">
                <span
                  class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 font-bold text-accent"
                >
                  #
                </span>
                <span class="truncate font-semibold text-text-primary">
                  {{ formatTagLabel(tagItem.name) }}
                </span>
              </div>
              <span
                class="shrink-0 rounded-full border border-border bg-bg-tertiary px-2.5 py-1 text-xs text-text-secondary"
              >
                {{ tagItem.postsCount }} публ.
              </span>
            </router-link>
          </div>
        </section>

        <section
          v-if="(activeType === 'all' || activeType === 'users') && users.length > 0"
          class="space-y-4"
        >
          <div class="flex items-center justify-between">
            <h2 class="flex items-center gap-2 text-lg font-bold">
              <i class="fa-solid fa-users text-accent-2"></i>
              <span>Користувачі</span>
              <span class="text-xs font-normal text-text-muted">({{ usersTotal }})</span>
            </h2>
            <button
              v-if="activeType === 'all' && usersTotal > users.length"
              type="button"
              class="text-xs font-medium text-accent hover:underline cursor-pointer"
              @click="selectTab('users')"
            >
              Переглянути всіх →
            </button>
          </div>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <router-link
              v-for="user in users"
              :key="user._id || user.username"
              :to="`/profile/${encodeURIComponent(user.username)}`"
              class="flex items-start gap-4 rounded-2xl border border-border bg-bg-secondary p-4 transition hover:-translate-y-0.5 hover:border-accent/60 hover:bg-bg-tertiary"
            >
              <img
                v-if="user.avatarUrl"
                :src="user.avatarUrl"
                :alt="user.displayName"
                class="h-12 w-12 shrink-0 rounded-full object-cover ring-1 ring-border"
              />
              <span
                v-else
                class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-accent to-accent-2 text-lg font-bold text-bg-primary"
              >
                {{ user.displayName?.[0]?.toUpperCase() || user.username[0]?.toUpperCase() || 'U' }}
              </span>

              <div class="min-w-0 flex-1">
                <div class="truncate font-bold text-text-primary">
                  {{ user.displayName || user.username }}
                </div>
                <div class="truncate text-xs text-text-muted">@{{ user.username }}</div>
                <p v-if="user.bio" class="mt-1.5 line-clamp-2 text-xs text-text-secondary">
                  {{ user.bio }}
                </p>
                <div class="mt-2 flex items-center gap-3 text-xs text-text-muted">
                  <span>Уловів: {{ user.postsCount ?? 0 }}</span>
                  <span>·</span>
                  <span>Підписників: {{ user.followersCount ?? 0 }}</span>
                </div>
              </div>
            </router-link>
          </div>
        </section>

        <section
          v-if="(activeType === 'all' || activeType === 'posts') && posts.length > 0"
          class="space-y-4"
        >
          <div class="flex items-center justify-between">
            <h2 class="flex items-center gap-2 text-lg font-bold">
              <i class="fa-solid fa-fish text-accent"></i>
              <span>Публікації</span>
              <span class="text-xs font-normal text-text-muted">({{ postsTotal }})</span>
            </h2>
            <button
              v-if="activeType === 'all' && postsTotal > posts.length"
              type="button"
              class="text-xs font-medium text-accent hover:underline cursor-pointer"
              @click="selectTab('posts')"
            >
              Переглянути всі →
            </button>
          </div>

          <div class="flex flex-col gap-6">
            <PostCard
              v-for="(postItem, index) in posts"
              :key="postItem._id || postItem.id"
              :post="postItem"
              @update:post="handlePostUpdate(index, $event)"
            />
          </div>
        </section>

        <div v-if="totalPages > 1" class="flex justify-center pt-4">
          <n-pagination
            :page="currentPage"
            :page-count="totalPages"
            @update:page="handlePageChange"
          />
        </div>
      </div>
    </div>
  </main>
</template>
