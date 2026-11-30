<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import { NModal } from 'naive-ui'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  MAP_INVALIDATE_DELAY_MS,
  MODAL_MAP_ZOOM,
  OSM_MAX_ZOOM,
  OSM_TILE_ATTRIBUTION,
  OSM_TILE_URL,
} from '../constants/map.constants'
import type { Post, PostLocation } from '../types/post'
import { usePost } from '../composables/usePost'
import { configureLeafletDefaultIcon } from '../utils/leaflet'

configureLeafletDefaultIcon()

const props = withDefaults(
  defineProps<{
    post?: Post
    location?: PostLocation | null
    isAuthor?: boolean
    variant?: 'inline' | 'chip'
  }>(),
  {
    post: undefined,
    location: undefined,
    isAuthor: undefined,
    variant: 'inline',
  }
)

const { isAuthor: checkPostAuthor } = usePost()

const showModal = ref(false)
const modalMapContainer = ref<HTMLElement | null>(null)
let mapInstance: L.Map | null = null

const isViewerAuthor = computed(() => {
  if (typeof props.isAuthor === 'boolean') return props.isAuthor
  if (props.post) return checkPostAuthor(props.post)
  return false
})

const normalizedLocation = computed<PostLocation>(() => {
  const loc = props.location ?? props.post?.location
  return {
    name: loc?.name || props.post?.locationName || undefined,
    lat: typeof loc?.lat === 'number' ? loc.lat : undefined,
    lng: typeof loc?.lng === 'number' ? loc.lng : undefined,
    isHidden: Boolean(loc?.isHidden ?? props.post?.isLocationHidden),
  }
})

const isHiddenForViewer = computed(
  () => Boolean(normalizedLocation.value.isHidden) && !isViewerAuthor.value
)

const isHiddenByAuthor = computed(
  () => Boolean(normalizedLocation.value.isHidden) && isViewerAuthor.value
)

const hasCoords = computed(
  () =>
    !isHiddenForViewer.value &&
    typeof normalizedLocation.value.lat === 'number' &&
    Number.isFinite(normalizedLocation.value.lat) &&
    typeof normalizedLocation.value.lng === 'number' &&
    Number.isFinite(normalizedLocation.value.lng)
)

const displayLabel = computed(() => {
  if (isHiddenForViewer.value) return 'Місце приховане'
  const trimmedName = normalizedLocation.value.name?.trim()
  if (trimmedName) return trimmedName
  if (hasCoords.value) {
    return `${normalizedLocation.value.lat!.toFixed(4)}, ${normalizedLocation.value.lng!.toFixed(4)}`
  }
  if (isHiddenByAuthor.value) return 'Прихована локація'
  return ''
})

const shouldRender = computed(() => isHiddenForViewer.value || Boolean(displayLabel.value))

const destroyModalMap = () => {
  if (mapInstance) {
    mapInstance.remove()
    mapInstance = null
  }
}

const initModalMap = async () => {
  if (!hasCoords.value) return
  await nextTick()
  const container = modalMapContainer.value
  if (!container) return

  destroyModalMap()

  const coords: [number, number] = [
    normalizedLocation.value.lat!,
    normalizedLocation.value.lng!,
  ]

  mapInstance = L.map(container, {
    zoomControl: true,
    attributionControl: true,
  }).setView(coords, MODAL_MAP_ZOOM)

  L.tileLayer(OSM_TILE_URL, {
    maxZoom: OSM_MAX_ZOOM,
    attribution: OSM_TILE_ATTRIBUTION,
  }).addTo(mapInstance)

  const readOnlyMarker = L.marker(coords, {
    draggable: false,
    keyboard: false,
  }).addTo(mapInstance)

  if (normalizedLocation.value.name?.trim()) {
    const labelEl = document.createElement('span')
    labelEl.textContent = normalizedLocation.value.name.trim()
    readOnlyMarker.bindTooltip(labelEl)
  }

  setTimeout(() => {
    mapInstance?.invalidateSize()
  }, MAP_INVALIDATE_DELAY_MS)
}

const openModal = () => {
  if (!hasCoords.value) return
  showModal.value = true
}

watch(showModal, (visible) => {
  if (visible) {
    setTimeout(() => {
      if (!mapInstance && showModal.value) {
        void initModalMap()
      } else {
        mapInstance?.invalidateSize()
      }
    }, 60)
  } else {
    destroyModalMap()
  }
})

onUnmounted(() => {
  destroyModalMap()
})
</script>

<template>
  <div v-if="shouldRender" class="inline-flex max-w-full" @click.stop>
    <span
      v-if="isHiddenForViewer"
      :class="
        variant === 'chip'
          ? 'inline-flex items-center gap-1.5 bg-bg-primary border border-yellow-700/50 text-yellow-500 px-3 py-1.5 rounded-md text-sm font-medium'
          : 'inline-flex items-center gap-1.5 text-sm text-accent-2'
      "
    >
      <i class="fa-solid fa-lock"></i>
      <span>Місце приховане</span>
    </span>

    <button
      v-else-if="hasCoords"
      type="button"
      :class="
        variant === 'chip'
          ? 'inline-flex max-w-full items-center gap-1.5 bg-bg-primary border border-green-700/50 text-green-500 px-3 py-1.5 rounded-md text-sm font-medium transition hover:border-green-500 hover:bg-green-500/10 cursor-pointer'
          : 'inline-flex max-w-full items-center gap-1.5 text-sm text-accent-2 transition hover:text-accent hover:underline cursor-pointer'
      "
      title="Натисніть, щоб переглянути на карті"
      @click.stop="openModal"
    >
      <i class="fa-solid fa-location-dot shrink-0"></i>
      <span class="truncate">{{ displayLabel }}</span>
      <i
        v-if="isHiddenByAuthor"
        class="fa-solid fa-lock shrink-0 text-xs text-yellow-500"
        title="Локацію приховано від інших користувачів"
      ></i>
      <i class="fa-regular fa-map shrink-0 text-xs opacity-75"></i>
    </button>

    <span
      v-else
      :class="
        variant === 'chip'
          ? 'inline-flex max-w-full items-center gap-1.5 bg-bg-primary border border-green-700/50 text-green-500 px-3 py-1.5 rounded-md text-sm font-medium'
          : 'inline-flex max-w-full items-center gap-1.5 text-sm text-accent-2'
      "
    >
      <i class="fa-solid fa-location-dot shrink-0"></i>
      <span class="truncate">{{ displayLabel }}</span>
      <i
        v-if="isHiddenByAuthor"
        class="fa-solid fa-lock shrink-0 text-xs text-yellow-500"
        title="Локацію приховано від інших користувачів"
      ></i>
    </span>

    <n-modal
      v-model:show="showModal"
      preset="card"
      :title="displayLabel"
      :trap-focus="false"
      class="max-w-2xl"
      @after-enter="initModalMap"
      @after-leave="destroyModalMap"
    >
      <div class="space-y-3" @click.stop>
        <p v-if="hasCoords" class="text-xs text-text-secondary">
          <i class="fa-solid fa-location-dot mr-1.5 text-accent-2"></i>
          Координати: {{ normalizedLocation.lat!.toFixed(5) }},
          {{ normalizedLocation.lng!.toFixed(5) }}
          <span v-if="isHiddenByAuthor" class="ml-2 text-yellow-500">· Приховано від інших</span>
        </p>

        <div class="relative z-0 isolate overflow-hidden rounded-xl border border-border">
          <div ref="modalMapContainer" class="h-80 w-full sm:h-96" />
        </div>
      </div>
    </n-modal>
  </div>
</template>
