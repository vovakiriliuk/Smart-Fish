<script setup lang="ts">
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  COORDINATE_PRECISION,
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  MAP_INVALIDATE_DELAY_MS,
  MARKER_MAP_ZOOM,
  OSM_MAX_ZOOM,
  OSM_TILE_ATTRIBUTION,
  OSM_TILE_URL,
} from '../constants/map.constants'
import { GeocodingService } from '../services/GeocodingService'
import type { MapCoordinates } from '../types/interfaces/geocoding.interface'
import { configureLeafletDefaultIcon } from '../utils/leaflet'

configureLeafletDefaultIcon()

const props = withDefaults(
  defineProps<{
    lat?: number | null
    lng?: number | null
  }>(),
  {
    lat: null,
    lng: null,
  }
)

const emit = defineEmits<{
  (e: 'update:location', payload: MapCoordinates): void
  (e: 'resolved-name', name: string): void
}>()

const mapContainer = ref<HTMLElement | null>(null)
const errorMessage = ref('')
const isGeocoding = ref(false)

let map: L.Map | null = null
let marker: L.Marker | null = null
let abortController: AbortController | null = null

const hasValidCoords = (lat: unknown, lng: unknown): boolean =>
  typeof lat === 'number' &&
  typeof lng === 'number' &&
  Number.isFinite(lat) &&
  Number.isFinite(lng)

const syncMarker = (
  lat: number | null | undefined,
  lng: number | null | undefined,
  pan = false
) => {
  if (!map) return

  if (hasValidCoords(lat, lng)) {
    const coords: [number, number] = [lat as number, lng as number]
    if (marker) {
      marker.setLatLng(coords)
    } else {
      marker = L.marker(coords).addTo(map)
    }
    if (pan) {
      map.setView(coords, Math.max(map.getZoom(), MARKER_MAP_ZOOM))
    }
  } else if (marker) {
    marker.remove()
    marker = null
  }
}

const lookupLocationName = async (lat: number, lng: number) => {
  abortController?.abort()
  abortController = new AbortController()
  const currentController = abortController

  isGeocoding.value = true
  try {
    const resolvedName = await GeocodingService.reverseGeocode(
      lat,
      lng,
      currentController.signal
    )
    if (!currentController.signal.aborted && resolvedName) {
      emit('resolved-name', resolvedName)
    }
  } catch (err: any) {
    if (err?.name !== 'AbortError') {
      // Non-fatal: user can still enter or keep manual location name
    }
  } finally {
    if (abortController === currentController) {
      isGeocoding.value = false
    }
  }
}

const clearMarker = () => {
  abortController?.abort()
  isGeocoding.value = false
  if (marker) {
    marker.remove()
    marker = null
  }
  emit('update:location', { lat: null, lng: null })
}

watch(
  () => [props.lat, props.lng] as const,
  ([newLat, newLng], [oldLat, oldLng]) => {
    if (newLat !== oldLat || newLng !== oldLng) {
      const wasEmpty = !hasValidCoords(oldLat, oldLng)
      syncMarker(newLat, newLng, wasEmpty && hasValidCoords(newLat, newLng))
    }
  }
)

onMounted(async () => {
  try {
    await nextTick()
    if (!mapContainer.value) return

    const initialHasCoords = hasValidCoords(props.lat, props.lng)
    const initialCenter: [number, number] = initialHasCoords
      ? [props.lat as number, props.lng as number]
      : DEFAULT_MAP_CENTER
    const initialZoom = initialHasCoords ? MARKER_MAP_ZOOM : DEFAULT_MAP_ZOOM

    map = L.map(mapContainer.value).setView(initialCenter, initialZoom)

    L.tileLayer(OSM_TILE_URL, {
      maxZoom: OSM_MAX_ZOOM,
      attribution: OSM_TILE_ATTRIBUTION,
    }).addTo(map)

    if (initialHasCoords) {
      syncMarker(props.lat, props.lng, false)
    }

    map.on('click', (e: L.LeafletMouseEvent) => {
      const wrapped = e.latlng.wrap()
      const lat = Number(wrapped.lat.toFixed(COORDINATE_PRECISION))
      const lng = Number(wrapped.lng.toFixed(COORDINATE_PRECISION))

      syncMarker(lat, lng, false)
      emit('update:location', { lat, lng })
      void lookupLocationName(lat, lng)
    })

    setTimeout(() => {
      map?.invalidateSize()
    }, MAP_INVALIDATE_DELAY_MS)
  } catch (error: any) {
    errorMessage.value = error?.message || 'Не вдалося завантажити інтерактивну карту.'
  }
})

onUnmounted(() => {
  abortController?.abort()
  map?.remove()
  map = null
  marker = null
})
</script>

<template>
  <div class="space-y-2">
    <div
      v-if="errorMessage"
      class="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400"
    >
      {{ errorMessage }}
    </div>

    <div v-else class="relative z-0 isolate overflow-hidden rounded-xl border border-border">
      <div ref="mapContainer" class="h-80 w-full sm:h-96" />
    </div>

    <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
      <div class="flex items-center gap-2">
        <span v-if="isGeocoding" class="inline-flex items-center gap-1.5 text-accent">
          <i class="fa-solid fa-spinner fa-spin"></i>
          Визначення назви локації...
        </span>
        <span
          v-else-if="hasValidCoords(lat, lng)"
          class="inline-flex items-center gap-1.5 text-accent-2"
        >
          <i class="fa-solid fa-location-crosshairs"></i>
          Координати: {{ Number(lat).toFixed(5) }}, {{ Number(lng).toFixed(5) }}
        </span>
        <span v-else class="text-text-muted">
          Натисніть на карту, щоб відмітити місце улову
        </span>
      </div>

      <button
        v-if="hasValidCoords(lat, lng)"
        type="button"
        class="inline-flex items-center gap-1 text-red-400 hover:text-red-300 transition cursor-pointer"
        @click="clearMarker"
      >
        <i class="fa-solid fa-xmark"></i>
        <span>Очистити точку</span>
      </button>
    </div>
  </div>
</template>
