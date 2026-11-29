<script setup lang="ts">
import { ref, onBeforeUnmount } from 'vue'
import { NAutoComplete, NTag } from 'naive-ui'
import { TagService } from '../../services/TagService'

const props = defineProps<{
  modelValue: string[]
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string[]): void
}>()

const tagInput = ref('')
const suggestions = ref<string[]>([])
let debounceTimer: ReturnType<typeof setTimeout> | null = null

const normalizeTag = (raw: string) => raw.replace(/^#/, '').trim().toLowerCase()

const handleSearch = (query: string) => {
  tagInput.value = query
  if (debounceTimer) clearTimeout(debounceTimer)

  const trimmed = normalizeTag(query)
  if (!trimmed) {
    suggestions.value = []
    return
  }

  debounceTimer = setTimeout(async () => {
    try {
      const { data } = await TagService.searchTags(trimmed)
      const list = Array.isArray(data) ? data : (data as any)?.data ?? []
      suggestions.value = list
        .map((t: any) => {
          const raw = typeof t === 'string' ? t : t?.name
          return typeof raw === 'string' ? normalizeTag(raw) : ''
        })
        .filter((t: string) => t && !props.modelValue.includes(t))
    } catch {
      suggestions.value = []
    }
  }, 300)
}

const addTag = (rawTag: string) => {
  const normalized = normalizeTag(rawTag)
  if (!normalized) return

  if (!props.modelValue.includes(normalized)) {
    emit('update:modelValue', [...props.modelValue, normalized])
  }
  tagInput.value = ''
  suggestions.value = []
}

const removeTag = (tagToRemove: string) => {
  emit(
    'update:modelValue',
    props.modelValue.filter((t) => t !== tagToRemove)
  )
}

const handleKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault()
    addTag(tagInput.value)
  }
}

onBeforeUnmount(() => {
  if (debounceTimer) clearTimeout(debounceTimer)
})
</script>

<template>
  <div class="w-full space-y-2">
    <n-auto-complete
      :value="tagInput"
      :options="suggestions.map((s) => ({ label: `#${s}`, value: s }))"
      placeholder="Введіть тег та натисніть Enter..."
      clear-after-select
      @update:value="handleSearch"
      @select="addTag"
      @keydown="handleKeydown"
    />

    <div v-if="modelValue.length > 0" class="flex flex-wrap gap-2">
      <n-tag
        v-for="tag in modelValue"
        :key="tag"
        closable
        round
        @close="removeTag(tag)"
      >
        #{{ tag }}
      </n-tag>
    </div>
  </div>
</template>
