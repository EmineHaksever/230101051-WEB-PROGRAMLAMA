// Liste ve arama sayfalarında filtre, sıralama ve sayfa numarasını adres çubuğundaki sorguyla (route.query) eşitler.
// Böylece filtreli sayfa paylaşılabilir, geri tuşu çalışır ve SSR aynı sonucu üretir.
import type { SortOption } from '~/types'
import type { ApiQuery } from './useApi'

export interface ListingFilters {
  sort: SortOption
  page: number
  brand: string[]
  city: string[]
  minPrice?: number
  maxPrice?: number
  minRating?: number
}

const sorts: SortOption[] = ['recommended', 'price-asc', 'price-desc', 'rating', 'newest']

function first(value: unknown): string {
  const v = Array.isArray(value) ? value[0] : value
  return typeof v === 'string' ? v : ''
}
function asList(value: unknown): string[] {
  return first(value).split(',').filter(Boolean)
}
function asNumber(value: unknown): number | undefined {
  const n = Number(first(value))
  return first(value) !== '' && Number.isFinite(n) ? n : undefined
}

export function useListingQuery() {
  const route = useRoute()
  const router = useRouter()

  const filters = computed<ListingFilters>(() => {
    const sort = first(route.query.sort) as SortOption
    return {
      sort: sorts.includes(sort) ? sort : 'recommended',
      page: Math.max(1, asNumber(route.query.page) ?? 1),
      brand: asList(route.query.brand),
      city: asList(route.query.city),
      minPrice: asNumber(route.query.minPrice),
      maxPrice: asNumber(route.query.maxPrice),
      minRating: asNumber(route.query.minRating)
    }
  })

  /** API'ye gidecek sorgu */
  const apiQuery = computed<ApiQuery>(() => ({ ...filters.value, limit: 12 }))

  const activeCount = computed(() => filters.value.brand.length + filters.value.city.length + (filters.value.minPrice !== undefined || filters.value.maxPrice !== undefined ? 1 : 0) + (filters.value.minRating ? 1 : 0))

  /** Filtre değişince 1. sayfaya döner; yalnızca sayfa değişiyorsa sayfa korunur */
  function update(changes: Partial<ListingFilters>): void {
    const next = { ...filters.value, ...changes }
    if (!('page' in changes)) next.page = 1
    const query: Record<string, string> = {}
    for (const [key, value] of Object.entries(route.query)) {
      if (typeof value === 'string' && !['sort', 'page', 'brand', 'city', 'minPrice', 'maxPrice', 'minRating'].includes(key)) query[key] = value
    }
    if (next.sort !== 'recommended') query.sort = next.sort
    if (next.page > 1) query.page = String(next.page)
    if (next.brand.length) query.brand = next.brand.join(',')
    if (next.city.length) query.city = next.city.join(',')
    if (next.minPrice !== undefined) query.minPrice = String(next.minPrice)
    if (next.maxPrice !== undefined) query.maxPrice = String(next.maxPrice)
    if (next.minRating) query.minRating = String(next.minRating)
    void router.push({ query })
  }

  function clear(): void {
    update({ brand: [], city: [], minPrice: undefined, maxPrice: undefined, minRating: undefined })
  }

  return { filters, apiQuery, activeCount, update, clear }
}
