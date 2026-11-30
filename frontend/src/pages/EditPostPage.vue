<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { NSwitch } from 'naive-ui'
import { PostService } from '../services/PostService'
import { usePost } from '../composables/usePost'
import { editPostSchema } from '../types/schemas/post.schema'
import type { MapCoordinates } from '../types/interfaces/geocoding.interface'
import { MAX_LOCATION_NAME_LENGTH } from '../constants/map.constants'
import TagAutocompleteInput from '../components/tags/TagAutocompleteInput.vue'
import MapPicker from '../components/MapPicker.vue'

const route = useRoute()
const router = useRouter()
const { isAuthor } = usePost()

const loading = ref(true)
const submitting = ref(false)
const errorMessage = ref('')
const existingImages = ref<string[]>([])
const newFiles = ref<File[]>([])
const isLocationNameManual = ref(false)
const suggestedLocationName = ref('')

const form = ref({
  text: '',
  species: '',
  weight: '',
  length: '',
  method: '',
  bait: '',
  locationName: '',
  lat: null as number | null,
  lng: null as number | null,
  isLocationHidden: false,
  tags: [] as string[],
})

const totalImages = computed(() => existingImages.value.length + newFiles.value.length)
const postId = () => String(route.params.id)

onMounted(async () => {
  try {
    const post = (await PostService.getPostById(postId())).data as any
    if (!isAuthor(post)) {
      errorMessage.value = 'Редагувати публікацію може лише її автор.'
      return
    }

    const details = post.catchDetails || {}
    const initialLocationName = post.location?.name || post.locationName || ''

    form.value = {
      text: post.text || '',
      species: details.species || '',
      weight: details.weight == null ? '' : String(details.weight),
      length: details.length == null ? '' : String(details.length),
      method: details.method || '',
      bait: details.bait || '',
      locationName: initialLocationName,
      lat: typeof post.location?.lat === 'number' ? post.location.lat : null,
      lng: typeof post.location?.lng === 'number' ? post.location.lng : null,
      isLocationHidden: Boolean(post.location?.isHidden ?? post.isLocationHidden),
      tags: Array.from(
        new Set(
          (post.tags || [])
            .map((t: string) => t.replace(/^#/, '').trim().toLowerCase())
            .filter(Boolean)
        )
      ) as string[],
    }
    isLocationNameManual.value = Boolean(initialLocationName.trim())
    existingImages.value = [...(post.images || [])]
  } catch (error: any) {
    errorMessage.value = error.response?.data?.message || 'Не вдалося завантажити публікацію.'
  } finally {
    loading.value = false
  }
})

const handleLocationNameInput = (event: Event) => {
  const value = (event.target as HTMLInputElement).value
  form.value.locationName = value
  isLocationNameManual.value = value.trim().length > 0
}

const handleLocationSet = (location: MapCoordinates) => {
  form.value.lat = location.lat
  form.value.lng = location.lng

  if (location.lat === null || location.lng === null) {
    suggestedLocationName.value = ''
    if (!isLocationNameManual.value) {
      form.value.locationName = ''
    }
  }
}

const handleResolvedLocationName = (name: string) => {
  suggestedLocationName.value = name
  if (!isLocationNameManual.value) {
    form.value.locationName = name
  }
}

const applySuggestedLocationName = () => {
  if (!suggestedLocationName.value) return
  form.value.locationName = suggestedLocationName.value
  isLocationNameManual.value = false
}

const handleFileChange = (event: Event) => {
  const files = Array.from((event.target as HTMLInputElement).files || [])
  if (totalImages.value + files.length > 5) {
    errorMessage.value = 'Можна додати максимум 5 зображень.'
    return
  }

  newFiles.value.push(...files)
  errorMessage.value = ''
}

const removeExistingImage = (index: number) => existingImages.value.splice(index, 1)
const removeNewFile = (index: number) => newFiles.value.splice(index, 1)

const submit = async () => {
  errorMessage.value = ''
  const tags = Array.from(
    new Set(
      form.value.tags.map((tag) => tag.replace(/^#/, '').trim().toLowerCase()).filter(Boolean)
    )
  )

  const parsed = editPostSchema.safeParse({
    text: form.value.text,
    species: form.value.species,
    weight: form.value.weight === '' ? undefined : Number(form.value.weight),
    length: form.value.length === '' ? undefined : Number(form.value.length),
    locationName: form.value.locationName,
    lat: form.value.lat,
    lng: form.value.lng,
    isLocationHidden: form.value.isLocationHidden,
    tags,
  })

  if (!parsed.success) {
    errorMessage.value = parsed.error.issues[0]?.message || 'Перевірте дані форми.'
    return
  }

  submitting.value = true
  try {
    const images = [...existingImages.value]
    for (const file of newFiles.value) {
      const response = await PostService.uploadImage(file)
      const uploaded = response.data
      if (!uploaded?.url) {
        throw new Error('Не вдалося завантажити зображення')
      }
      images.push(uploaded.url)
    }

    const trimmedLocationName = (parsed.data.locationName || '').trim()
    const hasCoordinates = parsed.data.lat != null && parsed.data.lng != null
    const locationPayload =
      trimmedLocationName || hasCoordinates || parsed.data.isLocationHidden
        ? {
            name: trimmedLocationName || undefined,
            lat: hasCoordinates ? parsed.data.lat! : undefined,
            lng: hasCoordinates ? parsed.data.lng! : undefined,
            isHidden: parsed.data.isLocationHidden,
          }
        : null

    await PostService.updatePost(postId(), {
      text: parsed.data.text,
      images,
      tags: parsed.data.tags,
      catchDetails: {
        species: parsed.data.species || undefined,
        weight: parsed.data.weight,
        length: parsed.data.length,
        method: form.value.method || undefined,
        bait: form.value.bait || undefined,
      },
      location: locationPayload,
    })

    await router.push(`/post/${postId()}`)
  } catch (error: any) {
    errorMessage.value =
      error.response?.data?.message || error.message || 'Не вдалося зберегти зміни.'
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <main class="min-h-screen bg-bg-primary py-8 text-text-primary">
    <div class="content-container">
      <div class="rounded-xl border border-border bg-bg-secondary p-6 shadow-lg sm:p-8">
        <div class="mb-6 flex items-center justify-between border-b border-border pb-4">
          <h1 class="text-2xl font-bold">Редагувати улов</h1>
          <button
            type="button"
            class="text-text-secondary hover:text-text-primary"
            @click="router.back()"
          >
            Назад
          </button>
        </div>

        <div v-if="loading" class="py-16 text-center text-text-secondary">
          Завантаження даних...
        </div>

        <div
          v-else-if="errorMessage && !form.text && existingImages.length === 0"
          class="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-400"
        >
          {{ errorMessage }}
        </div>

        <form v-else class="space-y-5" @submit.prevent="submit">
          <label class="block">
            Опис
            <textarea v-model="form.text" rows="6" maxlength="2000" class="field" />
          </label>

          <div class="grid gap-4 sm:grid-cols-2">
            <label>
              Вид риби
              <input v-model="form.species" class="field" />
            </label>
            <label>
              Метод лову
              <input v-model="form.method" class="field" />
            </label>
            <label>
              Вага (кг)
              <input v-model="form.weight" type="number" min="0" step="0.01" class="field" />
            </label>
            <label>
              Довжина (см)
              <input v-model="form.length" type="number" min="0" step="0.1" class="field" />
            </label>
            <label class="sm:col-span-2">
              Принада
              <input v-model="form.bait" class="field" />
            </label>
          </div>

          <div class="rounded-lg border border-border bg-bg-primary p-4 space-y-4">
            <div class="space-y-2">
              <label class="block">
                Локація
                <input
                  :value="form.locationName"
                  :maxlength="MAX_LOCATION_NAME_LENGTH"
                  placeholder="Оберіть точку на карті або введіть назву вручну"
                  class="field"
                  @input="handleLocationNameInput"
                />
              </label>

              <div
                v-if="
                  isLocationNameManual &&
                  suggestedLocationName &&
                  suggestedLocationName !== form.locationName.trim()
                "
                class="flex items-center gap-2 text-xs text-text-secondary"
              >
                <span>Визначено за картою:</span>
                <button
                  type="button"
                  class="text-accent hover:underline cursor-pointer text-left"
                  @click="applySuggestedLocationName"
                >
                  {{ suggestedLocationName }}
                </button>
              </div>
            </div>

            <MapPicker
              :lat="form.lat"
              :lng="form.lng"
              @update:location="handleLocationSet"
              @resolved-name="handleResolvedLocationName"
            />

            <div class="flex items-center justify-between pt-2">
              <div>
                <span class="block text-sm font-medium">Приховати точну локацію</span>
                <span class="text-xs text-text-secondary">Локацію бачитимете тільки ви</span>
              </div>
              <n-switch v-model:value="form.isLocationHidden" />
            </div>
          </div>

          <div>
            <span class="mb-1 block">Теги</span>
            <TagAutocompleteInput v-model="form.tags" />
          </div>

          <div class="rounded-lg border border-border bg-bg-primary p-4">
            <div class="mb-3 flex justify-between text-sm text-text-secondary">
              <span>Зображення</span>
              <span>{{ totalImages }}/5</span>
            </div>

            <div class="flex flex-wrap gap-3">
              <div v-for="(image, index) in existingImages" :key="image" class="relative h-20 w-20">
                <img :src="image" class="h-full w-full rounded object-cover" />
                <button
                  type="button"
                  class="absolute -right-2 -top-2 rounded-full bg-red-600 px-2 text-white"
                  @click="removeExistingImage(index)"
                >
                  ×
                </button>
              </div>

              <div
                v-for="(file, index) in newFiles"
                :key="`${file.name}-${index}`"
                class="relative flex h-20 w-20 items-center justify-center rounded border border-border text-xs text-text-secondary"
              >
                {{ file.name.slice(0, 10) }}
                <button
                  type="button"
                  class="absolute -right-2 -top-2 rounded-full bg-red-600 px-2 text-white"
                  @click="removeNewFile(index)"
                >
                  ×
                </button>
              </div>
            </div>

            <input
              class="mt-4 text-sm text-text-secondary"
              type="file"
              accept="image/*"
              multiple
              :disabled="totalImages >= 5"
              @change="handleFileChange"
            />
          </div>

          <p
            v-if="errorMessage"
            class="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-red-400"
          >
            {{ errorMessage }}
          </p>

          <button
            type="submit"
            class="w-full rounded-lg bg-accent px-4 py-3 font-semibold text-bg-primary disabled:opacity-50"
            :disabled="submitting"
          >
            {{ submitting ? 'Збереження...' : 'Зберегти зміни' }}
          </button>
        </form>
      </div>
    </div>
  </main>
</template>

<style scoped>
.field {
  margin-top: 0.25rem;
  width: 100%;
  border: 1px solid var(--color-border);
  border-radius: 0.5rem;
  background: var(--color-bg-primary);
  padding: 0.75rem;
  outline: none;
}

.field:focus {
  border-color: var(--color-accent);
}
</style>
