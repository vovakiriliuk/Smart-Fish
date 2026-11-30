<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, NInput, NPagination, NSelect, NSpin, useMessage } from 'naive-ui'
import {
  ADMIN_SEARCH_DEBOUNCE_MS,
  ADMIN_USER_ROLE_OPTIONS,
  ADMIN_USER_STATUS_OPTIONS,
  ADMIN_USERS_PAGE_LIMIT,
} from '../constants/admin.constants'
import { routes } from '../routes/routes'
import { AdminService } from '../services/AdminService'
import type {
  AdminUserRoleFilter,
  AdminUserStatusFilter,
} from '../types/types/admin.type'
import type {
  AdminUserItem,
  AdminUsersQueryParams,
} from '../types/interfaces/admin.interface'

const router = useRouter()
const message = useMessage()

const users = ref<AdminUserItem[]>([])
const loading = ref(false)
const actionUserId = ref<string | null>(null)
const error = ref('')
const search = ref('')
const status = ref<AdminUserStatusFilter | null>(null)
const role = ref<AdminUserRoleFilter | null>(null)
const page = ref(1)
const total = ref(0)
const totalPages = ref(0)

let timer: ReturnType<typeof setTimeout> | undefined
let requestCounter = 0

const params = computed<AdminUsersQueryParams>(() => {
  const query: AdminUsersQueryParams = {
    page: page.value,
    limit: ADMIN_USERS_PAGE_LIMIT,
  }
  const trimmed = search.value.trim()
  if (trimmed) query.search = trimmed
  if (status.value) query.status = status.value
  if (role.value) query.role = role.value
  return query
})

async function load() {
  const currentRequest = ++requestCounter
  loading.value = true
  error.value = ''

  try {
    const { data } = await AdminService.getUsers(params.value)
    if (currentRequest !== requestCounter) return
    users.value = data.items
    total.value = data.total
    totalPages.value = data.totalPages
  } catch (e: any) {
    if (currentRequest !== requestCounter) return
    error.value = e.response?.data?.message || 'Не вдалося завантажити користувачів'
  } finally {
    if (currentRequest === requestCounter) {
      loading.value = false
    }
  }
}

watch([search, status, role], () => {
  page.value = 1
  clearTimeout(timer)
  timer = setTimeout(() => {
    void load()
  }, ADMIN_SEARCH_DEBOUNCE_MS)
})

const handlePageChange = (nextPage: number) => {
  page.value = nextPage
  void load()
}

onMounted(() => {
  void load()
})

onBeforeUnmount(() => {
  clearTimeout(timer)
})

async function toggleBan(user: AdminUserItem) {
  const shouldBan = user.isActive
  const action = shouldBan ? 'Заблокувати' : 'Розблокувати'
  if (!confirm(`${action} користувача @${user.username}?`)) return

  actionUserId.value = user._id
  try {
    await AdminService.setBan(user._id, shouldBan)
    message.success(
      shouldBan
        ? `Користувача @${user.username} заблоковано`
        : `Користувача @${user.username} розблоковано`
    )
    await load()
  } catch (e: any) {
    message.error(e.response?.data?.message || 'Операція не виконана')
  } finally {
    actionUserId.value = null
  }
}

async function remove(user: AdminUserItem) {
  if (!confirm(`Видалити @${user.username}? Це незворотна дія.`)) return

  actionUserId.value = user._id
  try {
    await AdminService.deleteUser(user._id)
    message.success(`Користувача @${user.username} видалено`)
    if (users.value.length === 1 && page.value > 1) {
      page.value -= 1
    }
    await load()
  } catch (e: any) {
    message.error(e.response?.data?.message || 'Не вдалося видалити користувача')
  } finally {
    actionUserId.value = null
  }
}
</script>

<template>
  <main class="min-h-screen bg-bg-primary py-8 text-text-primary">
    <div class="page-container">
      <div class="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            class="mb-2 text-text-secondary transition hover:text-accent cursor-pointer"
            @click="router.push(routes.ADMIN)"
          >
            ← До панелі
          </button>
          <h1 class="text-3xl font-bold">Користувачі</h1>
          <p class="mt-1 text-text-secondary">{{ total }} знайдено</p>
        </div>
      </div>

      <div class="mb-5 grid gap-3 md:grid-cols-[1fr_180px_180px]">
        <n-input
          v-model:value="search"
          clearable
          placeholder="Пошук за ім’ям, username або email"
        />
        <n-select
          v-model:value="status"
          clearable
          placeholder="Статус"
          :options="ADMIN_USER_STATUS_OPTIONS"
        />
        <n-select
          v-model:value="role"
          clearable
          placeholder="Роль"
          :options="ADMIN_USER_ROLE_OPTIONS"
        />
      </div>

      <div
        v-if="error"
        class="mb-4 flex items-center justify-between rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400"
      >
        <span>{{ error }}</span>
        <n-button size="small" type="primary" ghost @click="load">Повторити</n-button>
      </div>

      <div class="overflow-x-auto rounded-2xl border border-border bg-bg-secondary shadow-lg">
        <n-spin :show="loading">
          <table class="w-full text-left">
            <thead class="border-b border-border text-sm text-text-secondary">
              <tr>
                <th class="p-4">Користувач</th>
                <th class="p-4">Email</th>
                <th class="p-4">Роль</th>
                <th class="p-4">Статус</th>
                <th class="p-4 text-right">Дії</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="user in users"
                :key="user._id"
                class="border-b border-border/70 last:border-0"
              >
                <td class="p-4">
                  <router-link
                    :to="`/profile/${encodeURIComponent(user.username)}`"
                    class="group inline-block"
                  >
                    <div class="font-semibold transition group-hover:text-accent">
                      {{ user.displayName }}
                    </div>
                    <div class="text-sm text-text-secondary">@{{ user.username }}</div>
                  </router-link>
                </td>
                <td class="p-4 text-sm">{{ user.email }}</td>
                <td class="p-4 text-sm">
                  <span :class="user.role === 'admin' ? 'font-semibold text-accent' : 'text-text-secondary'">
                    {{ user.role === 'admin' ? 'Адміністратор' : 'Користувач' }}
                  </span>
                </td>
                <td class="p-4 text-sm">
                  <span :class="user.isActive ? 'text-green-400' : 'text-red-400'">
                    {{ user.isActive ? 'Активний' : 'Заблокований' }}
                  </span>
                </td>
                <td class="p-4">
                  <div class="flex justify-end gap-2">
                    <n-button
                      size="small"
                      :loading="actionUserId === user._id"
                      :disabled="user.role === 'admin' || actionUserId === user._id"
                      @click="toggleBan(user)"
                    >
                      {{ user.isActive ? 'Заблокувати' : 'Розблокувати' }}
                    </n-button>
                    <n-button
                      size="small"
                      type="error"
                      ghost
                      :disabled="user.role === 'admin' || actionUserId === user._id"
                      @click="remove(user)"
                    >
                      Видалити
                    </n-button>
                  </div>
                </td>
              </tr>

              <tr v-if="!loading && !users.length">
                <td colspan="5" class="p-10 text-center text-text-secondary">
                  Користувачів не знайдено
                </td>
              </tr>
            </tbody>
          </table>
        </n-spin>
      </div>

      <div v-if="totalPages > 1" class="mt-5 flex justify-center">
        <n-pagination :page="page" :page-count="totalPages" @update:page="handlePageChange" />
      </div>
    </div>
  </main>
</template>
