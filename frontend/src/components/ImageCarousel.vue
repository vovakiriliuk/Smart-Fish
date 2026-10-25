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
  <div class="image-carousel" v-if="images && images.length > 0">
    <div class="carousel-container">
      <img :src="images[currentIndex]" alt="Зображення улову" class="carousel-image" />
      
      <div v-if="hasMultiple" class="carousel-controls">
        <button class="nav-btn prev" @click="prevImage" aria-label="Попереднє фото">‹</button>
        <button class="nav-btn next" @click="nextImage" aria-label="Наступне фото">›</button>
      </div>

      <div v-if="hasMultiple" class="carousel-dots">
        <button 
          v-for="(_, index) in images" 
          :key="index" 
          type="button"
          :aria-label="`Перейти до фото ${index + 1}`"
          :class="['dot', { active: index === currentIndex }]"
          @click="currentIndex = index"
        ></button>
      </div>
    </div>
  </div>
  <div v-else class="no-image">
    <span>Фото відсутні 📷</span>
  </div>
</template>

<style scoped>
.carousel-container {
  position: relative;
  width: 100%;
  max-height: 500px;
  border-radius: 12px;
  overflow: hidden;
  background: #000;
  display: flex;
  align-items: center;
  justify-content: center;
}
.carousel-image {
  width: 100%;
  max-height: 500px;
  object-fit: contain;
}
.carousel-controls {
  position: absolute;
  top: 50%;
  width: 100%;
  display: flex;
  justify-content: space-between;
  transform: translateY(-50%);
  padding: 0 12px;
  pointer-events: none;
}
.nav-btn {
  pointer-events: auto;
  background: rgba(0, 0, 0, 0.5);
  color: white;
  border: none;
  font-size: 24px;
  width: 36px;
  height: 36px,;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
}
.nav-btn:hover {
  background: rgba(0, 0, 0, 0.8);
}
.carousel-dots {
  position: absolute;
  bottom: 12px;
  width: 100%;
  display: flex;
  justify-content: center;
  gap: 6px;
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.5);
  border: none;
  padding: 0;
  cursor: pointer;
  transition: background 0.2s;
}
.dot.active {
  background: white;
}
.no-image {
  padding: 40px;
  text-align: center;
  background: #f5f5f5;
  border-radius: 12px;
  color: #888;
}
</style>