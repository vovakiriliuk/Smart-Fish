<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { NModal, NForm, NFormItem, NInput, NSelect, NButton, useMessage } from 'naive-ui'
import type { UserProfile, UpdateProfilePayload } from '../../types/interfaces/profile.interface'
import { ProfileService } from '../../services/ProfileService'
import { experienceOptions, fishingTypeOptions } from '../../constants/profile.constants'

const props = defineProps<{
  show: boolean
  profile: UserProfile
}>()

const emit = defineEmits<{
  (e: 'update:show', value: boolean): void
  (e: 'updated', updatedProfile: UserProfile): void
}>()

const message = useMessage()
const loading = ref(false)

const formData = reactive<UpdateProfilePayload>({
  displayName: props.profile.displayName,
  bio: props.profile.bio || '',
  experienceLevel: props.profile.experienceLevel || 'beginner',
  favoriteFishingType: props.profile.favoriteFishingType || null,
})

watch(
  () => props.profile,
  (p) => {
    formData.displayName = p.displayName
    formData.bio = p.bio || ''
    formData.experienceLevel = p.experienceLevel || 'beginner'
    formData.favoriteFishingType = p.favoriteFishingType || null
  }
)

const handleClose = () => emit('update:show', false)

const handleSave = async () => {
  try {
    loading.value = true
    const payload: UpdateProfilePayload = {
      displayName: formData.displayName,
      bio: formData.bio,
      experienceLevel: formData.experienceLevel || undefined,
      favoriteFishingType: formData.favoriteFishingType || undefined,
    }
    const response = await ProfileService.updateProfile(payload)
    message.success('Профіль успішно оновлено')
    emit('updated', response.data)
    handleClose()
  } catch {
    message.error('Не вдалося оновити профіль')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <n-modal
    :show="show"
    preset="card"
    title="Редагування профілю"
    class="max-w-lg"
    @close="handleClose"
  >
    <n-form label-placement="top" class="space-y-4">
      <n-form-item label="Відображуване ім'я">
        <n-input v-model:value="formData.displayName" placeholder="Введіть ваше ім'я" />
      </n-form-item>

      <n-form-item label="Про себе (Bio)">
        <n-input
          v-model:value="formData.bio"
          type="textarea"
          placeholder="Короткий опис..."
          :rows="3"
        />
      </n-form-item>

      <n-form-item label="Рівень досвіду">
        <n-select v-model:value="formData.experienceLevel" :options="experienceOptions" />
      </n-form-item>

      <n-form-item label="Улюблений стиль риболовлі">
        <n-select
          v-model:value="formData.favoriteFishingType"
          :options="fishingTypeOptions"
          placeholder="Оберіть стиль риболовлі"
          clearable
        />
      </n-form-item>
    </n-form>

    <template #footer>
      <div class="flex justify-end gap-3">
        <n-button @click="handleClose">Скасувати</n-button>
        <n-button type="primary" :loading="loading" @click="handleSave">Зберегти</n-button>
      </div>
    </template>
  </n-modal>
</template>
