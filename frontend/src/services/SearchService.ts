import { AxiosService } from './AxiosService'
import type { GlobalSearchResponse, SearchQueryParams } from '../types/interfaces/search.interface'

export const SearchService = {
  search(params: SearchQueryParams) {
    return AxiosService.get<GlobalSearchResponse>('/search', { params })
  },
}
