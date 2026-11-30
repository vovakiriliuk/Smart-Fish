<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import {
  NForm,
  NFormItem,
  NInput,
  NInputNumber,
  NUpload,
  NSwitch,
  NButton,
  NCollapse,
  NCollapseItem,
  useMessage,
  type UploadFileInfo,
} from 'naive-ui'
import { createPostSchema } from '../types/schemas/post.schema'
import { PostService } from '../services/PostService'
import type { CreatePostPayload } from '../types/post'
import type { MapCoordinates } from '../types/interfaces/geocoding.interface'
import { MAX_LOCATION_NAME_LENGTH } from '../constants/map.constants'
import TagAutocompleteInput from '../components/tags/TagAutocompleteInput.vue'
import MapPicker from '../components/MapPicker.vue'

const router = useRouter()
const message = useMessage()
const loading = ref(false)
const isLocationNameManual = ref(false)
const suggestedLocationName = ref('')

const formData = reactive({
  title: '',
  content: '',
  images: [] as string[],
  fishType: '',
  weight: null as number | null,
  length: null as number | null,
  method: '',
  bait: '',
  locationName: '',
  lat: null as number | null,
  lng: null as number | null,
  isLocationHidden: false,
  tags: [] as string[],
})

const fileList = ref<UploadFileInfo[]>([])
const errors = reactive<Record<string, string>>({})

const handleCustomUpload = async ({ file, onFinish, onError }: any) => {
  try {
    const response = await PostService.uploadImage(file.file as File)
    const uploadedUrl = response.data.url
    formData.images.push(uploadedUrl)
    file.url = uploadedUrl
    onFinish()
  } catch {
    message.error('Не вдалося завантажити зображення')
    onError()
  }
}

const handleLocationNameInput = (value: string) => {
  formData.locationName = value
  isLocationNameManual.value = value.trim().length > 0
}

const handleLocationSet = (location: MapCoordinates) => {
  formData.lat = location.lat
  formData.lng = location.lng

  if (location.lat === null || location.lng === null) {
    suggestedLocationName.value = ''
    if (!isLocationNameManual.value) {
      formData.locationName = ''
    }
  }
}

const handleResolvedLocationName = (name: string) => {
  suggestedLocationName.value = name
  if (!isLocationNameManual.value) {
    formData.locationName = name
  }
}

const applySuggestedLocationName = () => {
  if (!suggestedLocationName.value) return
  formData.locationName = suggestedLocationName.value
  isLocationNameManual.value = false
}

const handleRemoveImage = (data: { file: UploadFileInfo }) => {
  if (data.file.url) {
    formData.images = formData.images.filter((url) => url !== data.file.url)
  }
}

const handleSubmit = async () => {
  Object.keys(errors).forEach((key) => delete errors[key])

  const validationResult = createPostSchema.safeParse(formData)

  if (!validationResult.success) {
    validationResult.error.issues.forEach((issue) => {
      const fieldName = issue.path[0] as string
      errors[fieldName] = issue.message
    })
    message.error('Будь ласка, перевірте правильність заповнення форми')
    return
  }

  const backendPayload: CreatePostPayload = {
    text:
      validationResult.data.title +
      (validationResult.data.content ? '\n\n' + validationResult.data.content : ''),
    images: validationResult.data.images,
    tags: validationResult.data.tags,
  }

  if (
    validationResult.data.fishType ||
    validationResult.data.weight != null ||
    validationResult.data.length != null ||
    validationResult.data.method ||
    validationResult.data.bait
  ) {
    backendPayload.catchDetails = {
      species: validationResult.data.fishType || undefined,
      weight: validationResult.data.weight ?? undefined,
      length: validationResult.data.length ?? undefined,
      method: validationResult.data.method || undefined,
      bait: validationResult.data.bait || undefined,
    }
  }

  const trimmedLocationName = validationResult.data.locationName?.trim()
  const hasCoordinates =
    validationResult.data.lat != null && validationResult.data.lng != null

  if (
    trimmedLocationName ||
    hasCoordinates ||
    validationResult.data.isLocationHidden
  ) {
    backendPayload.location = {
      name: trimmedLocationName || undefined,
      lat: hasCoordinates ? validationResult.data.lat! : undefined,
      lng: hasCoordinates ? validationResult.data.lng! : undefined,
      isHidden: validationResult.data.isLocationHidden,
    }
  }

  try {
    loading.value = true
    await PostService.createPost(backendPayload)
    message.success('Публікацію успішно створено!')
    router.push('/')
  } catch (err: any) {
    message.error(err.response?.data?.message || 'Помилка при створенні публікації')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="min-h-screen bg-bg-primary py-8 text-text-primary">
    <div class="content-container space-y-6">
      <div class="border-b border-border pb-4">
        <h1 class="text-2xl font-bold sm:text-3xl">Створити публікацію</h1>
        <p class="text-sm text-text-secondary">Поділіться своїм досвідом риболовлі з спільнотою</p>
      </div>

      <n-form label-placement="top" class="space-y-6">
        <n-form-item
          label="Заголовок"
          required
          :validation-status="errors.title ? 'error' : undefined"
          :feedback="errors.title"
        >
          <n-input
            v-model:value="formData.title"
            placeholder="Наприклад: Вдалий вихід на щуку вранці"
            maxlength="100"
            show-count
          />
        </n-form-item>

        <n-form-item
          label="Опис"
          :validation-status="errors.content ? 'error' : undefined"
          :feedback="errors.content"
        >
          <n-input
            v-model:value="formData.content"
            type="textarea"
            placeholder="Розкажіть детальніше про риболовлю..."
            maxlength="2000"
            show-count
            :rows="5"
          />
        </n-form-item>

        <n-form-item label="Зображення (максимум 5)">
          <n-upload
            v-model:file-list="fileList"
            list-type="image-card"
            :max="5"
            :custom-request="handleCustomUpload"
            @remove="handleRemoveImage"
          >
            Натисніть для завантаження
          </n-upload>
        </n-form-item>

        <n-collapse class="rounded-2xl border border-border bg-bg-secondary p-4">
          <n-collapse-item title="Деталі улову (необов'язково)" name="catch-details">
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2">
              <n-form-item label="Вид риби">
                <n-input v-model:value="formData.fishType" placeholder="Наприклад: Щука, Окунь" />
              </n-form-item>

              <n-form-item label="Метод ловлі">
                <n-input v-model:value="formData.method" placeholder="Наприклад: Спінінг, Фідер" />
              </n-form-item>

              <n-form-item label="Вага (кг)">
                <n-input-number
                  v-model:value="formData.weight"
                  :min="0"
                  :precision="2"
                  class="w-full"
                  placeholder="0.00"
                />
              </n-form-item>

              <n-form-item label="Довжина (см)">
                <n-input-number
                  v-model:value="formData.length"
                  :min="0"
                  :precision="1"
                  class="w-full"
                  placeholder="0"
                />
              </n-form-item>

              <n-form-item label="Принада" class="sm:col-span-2">
                <n-input
                  v-model:value="formData.bait"
                  placeholder="Наприклад: Воблер, Силікон 3 дюйми"
                />
              </n-form-item>
            </div>
          </n-collapse-item>
        </n-collapse>

        <div class="rounded-2xl border border-border bg-bg-secondary p-4 space-y-4">
          <div class="space-y-2">
            <n-form-item
              label="Локація"
              :show-feedback="Boolean(errors.locationName)"
              :validation-status="errors.locationName ? 'error' : undefined"
              :feedback="errors.locationName"
            >
              <n-input
                :value="formData.locationName"
                placeholder="Оберіть точку на карті або введіть назву вручну"
                :maxlength="MAX_LOCATION_NAME_LENGTH"
                clearable
                @update:value="handleLocationNameInput"
              />
            </n-form-item>

            <div
              v-if="
                isLocationNameManual &&
                suggestedLocationName &&
                suggestedLocationName !== formData.locationName.trim()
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
            :lat="formData.lat"
            :lng="formData.lng"
            @update:location="handleLocationSet"
            @resolved-name="handleResolvedLocationName"
          />

          <div class="flex items-center justify-between pt-2">
            <div>
              <span class="block text-sm font-medium">Приховати точну локацію</span>
              <span class="text-xs text-text-secondary">Локацію бачитимете тільки ви</span>
            </div>
            <n-switch v-model:value="formData.isLocationHidden" />
          </div>
        </div>

        <n-form-item label="Теги">
          <TagAutocompleteInput v-model="formData.tags" />
        </n-form-item>

        <div class="flex justify-end gap-4 pt-4">
          <n-button secondary @click="router.back()">Скасувати</n-button>
          <n-button type="primary" :loading="loading" @click="handleSubmit">
            Опублікувати
          </n-button>
        </div>
      </n-form>
    </div>
  </main>
</template>
