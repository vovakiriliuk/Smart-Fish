<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { NButton, NInput, NPagination, NSelect, NSpin } from 'naive-ui'
import { AdminService } from '../services/AdminService'

const router = useRouter()

const users = ref<any[]>([])
const loading = ref(false)
const error = ref('')
const search = ref('')
const status = ref('')
const role = ref('')
const page = ref(1)
const total = ref(0)
const totalPages = ref(0)

let timer: ReturnType<typeof setTimeout> | undefined

const statusOptions = [
  { label: 'Активні', value: 'active' },
  { label: 'Заблоковані', value: 'banned' },
]

const roleOptions = [
  { label: 'Користувач', value: 'user' },
  { label: 'Адміністратор', value: 'admin' },
]

const params = computed(() => ({
  search: search.value,
  status: status.value,
  role: role.value,
  page: page.value,
  limit: 20,
}))

async function load() {
  loading.value = true
  error.value = ''

  try {
    const { data } = await AdminService.getUsers(params.value)
    users.value = data.items
    total.value = data.total
    totalPages.value = data.totalPages
  } catch (e: any) {
    error.value = e.response?.data?.message || 'Не вдалося завантажити користувачів'
  } finally {
    loading.value = false
  }
}

watch([search, status, role], () => {
  page.value = 1
  clearTimeout(timer)
  timer = setTimeout(load, 350)
})

watch(page, load)

onMounted(load)

async function toggleBan(user: any) {
  const action = user.isActive ? 'Забанити' : 'Розбанити'
  if (!confirm(`${action} користувача @${user.username}?`)) return

  try {
    const { data: updated } = await AdminService.setBan(user._id, user.isActive)
    user.isActive = updated.isActive
  } catch (e: any) {
    alert(e.response?.data?.message || 'Операція не виконана')
  }
}

async function remove(user: any) {
  if (!confirm(`Видалити @${user.username}? Це незворотна дія.`)) return

  try {
    await AdminService.deleteUser(user._id)
    await load()
  } catch (e: any) {
    alert(e.response?.data?.message || 'Не вдалося видалити користувача')
  }
}
</script>

<template>
  <div class="min-h-screen bg-bg-primary py-8 text-text-primary">
    <div class="page-container">
      <div class="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <button class="mb-2 text-text-secondary hover:text-accent" @click="router.push('/admin')">
            ← До панелі
          </button>
          <h1 class="text-3xl font-bold">Користувачі</h1>
          <p class="mt-1 text-text-secondary">{{ total }} знайдено</p>
        </div>
      </div>

      <div class="mb-5 grid gap-3 md:grid-cols-[1fr_180px_160px]">
        <n-input
          v-model:value="search"
          clearable
          placeholder="Пошук за ім’ям, username або email"
        />
        <n-select v-model:value="status" clearable placeholder="Статус" :options="statusOptions" />
        <n-select v-model:value="role" clearable placeholder="Роль" :options="roleOptions" />
      </div>

      <p v-if="error" class="mb-4 text-red-400">{{ error }}</p>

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
                  <div class="font-semibold">{{ user.displayName }}</div>
                  <div class="text-sm text-text-secondary">@{{ user.username }}</div>
                </td>
                <td class="p-4 text-sm">{{ user.email }}</td>
                <td class="p-4">
                  <span :class="user.role === 'admin' ? 'text-accent' : 'text-text-secondary'">
                    {{ user.role }}
                  </span>
                </td>
                <td class="p-4">
                  <span :class="user.isActive ? 'text-green-400' : 'text-red-400'">
                    {{ user.isActive ? 'Активний' : 'Заблокований' }}
                  </span>
                </td>
                <td class="p-4">
                  <div class="flex justify-end gap-2">
                    <n-button
                      size="small"
                      :disabled="user.role === 'admin'"
                      @click="toggleBan(user)"
                    >
                      {{ user.isActive ? 'Забанити' : 'Розбанити' }}
                    </n-button>
                    <n-button
                      size="small"
                      type="error"
                      ghost
                      :disabled="user.role === 'admin'"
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
        <n-pagination v-model:page="page" :page-count="totalPages" />
      </div>
    </div>
  </div>
</template>
