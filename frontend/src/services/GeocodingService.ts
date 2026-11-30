import {
  MAX_LOCATION_NAME_LENGTH,
  NOMINATIM_LANGUAGE,
  NOMINATIM_REVERSE_URL,
  NOMINATIM_REVERSE_ZOOM,
} from '../constants/map.constants'
import type { NominatimReverseResponse } from '../types/interfaces/geocoding.interface'

export const GeocodingService = {
  async reverseGeocode(lat: number, lng: number, signal?: AbortSignal): Promise<string | null> {
    const url = new URL(NOMINATIM_REVERSE_URL)
    url.searchParams.set('format', 'jsonv2')
    url.searchParams.set('lat', String(lat))
    url.searchParams.set('lon', String(lng))
    url.searchParams.set('zoom', NOMINATIM_REVERSE_ZOOM)
    url.searchParams.set('accept-language', NOMINATIM_LANGUAGE)

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'Accept-Language': `${NOMINATIM_LANGUAGE},en;q=0.8`,
      },
      signal,
    })

    if (!response.ok) {
      return null
    }

    const data = (await response.json()) as NominatimReverseResponse
    const addr = data.address

    if (addr) {
      const feature =
        addr.water ||
        addr.river ||
        addr.lake ||
        addr.reservoir ||
        addr.stream ||
        addr.canal ||
        addr.bay ||
        addr.nature_reserve ||
        addr.park ||
        addr.beach ||
        data.name

      const settlement =
        addr.village ||
        addr.town ||
        addr.city ||
        addr.hamlet ||
        addr.locality ||
        addr.suburb ||
        addr.municipality

      const region = addr.district || addr.county || addr.state

      const parts: string[] = []
      for (const candidate of [feature, settlement, region]) {
        const trimmed = candidate?.trim()
        if (trimmed && !parts.includes(trimmed)) {
          parts.push(trimmed)
        }
      }

      if (parts.length > 0) {
        return parts.join(', ').slice(0, MAX_LOCATION_NAME_LENGTH)
      }
    }

    if (data.display_name) {
      return data.display_name
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean)
        .slice(0, 3)
        .join(', ')
        .slice(0, MAX_LOCATION_NAME_LENGTH)
    }

    return null
  },
}
