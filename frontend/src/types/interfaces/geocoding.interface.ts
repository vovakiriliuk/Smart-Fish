export interface MapCoordinates {
  lat: number | null
  lng: number | null
}

export interface NominatimAddress {
  water?: string
  river?: string
  lake?: string
  reservoir?: string
  stream?: string
  canal?: string
  bay?: string
  beach?: string
  park?: string
  nature_reserve?: string
  locality?: string
  suburb?: string
  city_district?: string
  hamlet?: string
  village?: string
  town?: string
  city?: string
  municipality?: string
  county?: string
  district?: string
  state?: string
  country?: string
}

export interface NominatimReverseResponse {
  name?: string
  display_name?: string
  address?: NominatimAddress
}
