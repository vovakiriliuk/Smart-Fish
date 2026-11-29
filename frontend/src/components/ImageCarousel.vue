<script setup lang="ts">
import { ref, computed, watch } from 'vue'

const props = defineProps<{
  images: string[]
}>()

const currentIndex = ref(0)
const hasMultiple = computed(() => props.images && props.images.length > 1)

watch(
  () => props.images,
  (newImages) => {
    if (!newImages || currentIndex.value >= newImages.length) {
      currentIndex.value = 0
    }
  },
  { deep: true }
)

const nextImage = () => {
  if (props.images && props.images.length > 0) {
    currentIndex.value = (currentIndex.value + 1) % props.images.length
  }
}

const prevImage = () => {
  if (props.images && props.images.length > 0) {
    currentIndex.value = (currentIndex.value - 1 + props.images.length) % props.images.length
  }
}
</script>

<template>
  <div v-if="images && images.length > 0" class="w-full">
    <div
      class="relative w-full max-h-[500px] rounded-xl overflow-hidden bg-black flex items-center justify-center"
    >
      <img
        :src="images[currentIndex]"
        alt="Зображення улову"
        class="w-full max-h-[500px] object-contain"
      />

      <div
        v-if="hasMultiple"
        class="absolute top-1/2 -translate-y-1/2 w-full flex justify-between px-3 pointer-events-none"
      >
        <button
          class="pointer-events-auto bg-black/50 hover:bg-black/80 text-white text-2xl w-9 h-9 flex items-center justify-center rounded-full transition-colors pb-1"
          @click="prevImage"
          aria-label="Попереднє фото"
        >
          ‹
        </button>
        <button
          class="pointer-events-auto bg-black/50 hover:bg-black/80 text-white text-2xl w-9 h-9 flex items-center justify-center rounded-full transition-colors pb-1"
          @click="nextImage"
          aria-label="Наступне фото"
        >
          ›
        </button>
      </div>

      <div v-if="hasMultiple" class="absolute bottom-3 w-full flex justify-center gap-1.5">
        <button
          v-for="(_, index) in images"
          :key="index"
          type="button"
          :aria-label="`Перейти до фото ${index + 1}`"
          :class="[
            'w-2 h-2 rounded-full transition-colors',
            index === currentIndex ? 'bg-white' : 'bg-white/50 hover:bg-white/70',
          ]"
          @click="currentIndex = index"
        ></button>
      </div>
    </div>
  </div>

  <div v-else class="p-10 text-center bg-gray-100 rounded-xl text-gray-500">
    <span class="inline-flex items-center gap-2"
      >Фото відсутні <i class="fa-solid fa-camera"></i
    ></span>
  </div>
</template>
