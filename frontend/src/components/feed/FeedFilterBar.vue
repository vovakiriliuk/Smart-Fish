<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  species: string
  method: string
}>()

const emit = defineEmits<{
  (e: 'update:species', value: string): void
  (e: 'update:method', value: string): void
  (e: 'reset'): void
}>()

const popularSpecies = [
  'Щука',
  'Окунь',
  'Судак',
  'Короп',
  'Карась',
  'Сом',
  'Форель',
  'Лящ',
  'Плітка',
  'Товстолоб',
  'Амур',
  'Харіус',
]

const popularMethods = [
  'Спінінг',
  'Фідер',
  'Поплавок',
  'Карпфішинг',
  'Джиг',
  'Твічінг',
  'Тролінг',
  'Нахлист',
  'Донка',
  'Зимова ловля',
]

const hasActiveFilters = computed(() => Boolean(props.species || props.method))

const handleSpeciesChange = (event: Event) => {
  const value = (event.target as HTMLSelectElement).value
  emit('update:species', value)
}

const handleMethodChange = (event: Event) => {
  const value = (event.target as HTMLSelectElement).value
  emit('update:method', value)
}

const toggleSpecies = (name: string) => {
  if (props.species.toLowerCase() === name.toLowerCase()) {
    emit('update:species', '')
  } else {
    emit('update:species', name)
  }
}

const toggleMethod = (name: string) => {
  if (props.method.toLowerCase() === name.toLowerCase()) {
    emit('update:method', '')
  } else {
    emit('update:method', name)
  }
}

const clearSpecies = () => {
  emit('update:species', '')
}

const clearMethod = () => {
  emit('update:method', '')
}

const resetAll = () => {
  emit('reset')
}
</script>

<template>
  <div class="bg-bg-secondary/90 border border-border rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
    <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
      <div class="flex-1 relative">
        <label class="block text-xs font-semibold text-text-muted mb-1.5 uppercase tracking-wider">
          Вид риби
        </label>
        <div class="relative">
          <select
            :value="species"
            @change="handleSpeciesChange"
            class="w-full bg-bg-tertiary border border-border text-text-primary rounded-xl px-3.5 py-2.5 text-sm appearance-none focus:outline-none focus:border-accent transition cursor-pointer pr-9"
          >
            <option value="">Всі види риб</option>
            <option v-for="item in popularSpecies" :key="item" :value="item">
              {{ item }}
            </option>
          </select>
          <div
            class="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-text-muted text-xs"
          >
            <i class="fa-solid fa-chevron-down"></i>
          </div>
        </div>
      </div>

      <div class="flex-1 relative">
        <label class="block text-xs font-semibold text-text-muted mb-1.5 uppercase tracking-wider">
          Метод лову
        </label>
        <div class="relative">
          <select
            :value="method"
            @change="handleMethodChange"
            class="w-full bg-bg-tertiary border border-border text-text-primary rounded-xl px-3.5 py-2.5 text-sm appearance-none focus:outline-none focus:border-accent transition cursor-pointer pr-9"
          >
            <option value="">Всі методи лову</option>
            <option v-for="item in popularMethods" :key="item" :value="item">
              {{ item }}
            </option>
          </select>
          <div
            class="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-text-muted text-xs"
          >
            <i class="fa-solid fa-chevron-down"></i>
          </div>
        </div>
      </div>
    </div>

    <div
      class="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs text-text-muted scrollbar-thin"
    >
      <span class="shrink-0 font-medium mr-1">Популярне:</span>
      <button
        v-for="item in popularSpecies.slice(0, 4)"
        :key="item"
        type="button"
        @click="toggleSpecies(item)"
        class="shrink-0 px-2.5 py-1 rounded-lg border transition-all cursor-pointer"
        :class="[
          species.toLowerCase() === item.toLowerCase()
            ? 'bg-accent/20 border-accent text-accent font-semibold'
            : 'bg-bg-tertiary border-border text-text-secondary hover:border-text-muted hover:text-text-primary',
        ]"
      >
        {{ item }}
      </button>

      <div class="h-4 w-px bg-border shrink-0 mx-1"></div>

      <button
        v-for="item in popularMethods.slice(0, 3)"
        :key="item"
        type="button"
        @click="toggleMethod(item)"
        class="shrink-0 px-2.5 py-1 rounded-lg border transition-all cursor-pointer"
        :class="[
          method.toLowerCase() === item.toLowerCase()
            ? 'bg-accent-2/20 border-accent-2 text-accent-2 font-semibold'
            : 'bg-bg-tertiary border-border text-text-secondary hover:border-text-muted hover:text-text-primary',
        ]"
      >
        {{ item }}
      </button>
    </div>

    <div
      v-if="hasActiveFilters"
      class="pt-3 border-t border-border/70 flex flex-wrap items-center justify-between gap-2.5"
    >
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-xs text-text-muted">Активні фільтри:</span>

        <span
          v-if="species"
          class="inline-flex items-center gap-1.5 px-3 py-1 bg-accent/15 border border-accent/30 text-accent rounded-full text-xs font-medium"
        >
          <span class="inline-flex items-center gap-1.5"
            ><i class="fa-solid fa-fish"></i> Вид: <strong>{{ species }}</strong></span
          >
          <button
            type="button"
            @click="clearSpecies"
            class="hover:text-white transition cursor-pointer p-0.5"
            title="Видалити фільтр"
          >
            <i class="fa-solid fa-xmark"></i>
          </button>
        </span>

        <span
          v-if="method"
          class="inline-flex items-center gap-1.5 px-3 py-1 bg-accent-2/15 border border-accent-2/30 text-accent-2 rounded-full text-xs font-medium"
        >
          <span class="inline-flex items-center gap-1.5"
            ><i class="fa-solid fa-water"></i> Метод: <strong>{{ method }}</strong></span
          >
          <button
            type="button"
            @click="clearMethod"
            class="hover:text-white transition cursor-pointer p-0.5"
            title="Видалити фільтр"
          >
            <i class="fa-solid fa-xmark"></i>
          </button>
        </span>
      </div>

      <button
        type="button"
        @click="resetAll"
        class="inline-flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 font-medium transition cursor-pointer px-2.5 py-1 rounded-lg hover:bg-red-500/10"
      >
        <i class="fa-solid fa-rotate-left text-[11px]"></i>
        <span>Скинути фільтри</span>
      </button>
    </div>
  </div>
</template>
