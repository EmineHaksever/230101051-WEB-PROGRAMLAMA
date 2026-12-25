// API sözleşmesi: istek parametreleri, başarılı yanıt sarmalayıcıları ve hata gövdesi.
import type { Product, ProductType } from './catalog'

/** Tüm başarılı yanıtlar bu sarmalayıcıyla döner */
export interface ApiResponse<T> {
  data: T
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface FacetCount {
  value: string
  label: string
  count: number
}

export interface ProductFacets {
  types: FacetCount[]
  brands: FacetCount[]
  cities: FacetCount[]
  priceMin: number
  priceMax: number
}

/** Sayfalı liste yanıtı (ürünler, arama, yorumlar) */
export interface Paginated<T> {
  items: T[]
  pagination: PaginationMeta
  facets?: ProductFacets
}

export type ApiErrorCode = 'BAD_REQUEST' | 'NOT_FOUND' | 'INTERNAL_ERROR'

/** Hata yanıtı: her hata aynı biçimde döner */
export interface ApiErrorBody {
  error: {
    status: number
    code: ApiErrorCode
    message: string
    details?: string[]
  }
}

export type SortOption = 'recommended' | 'price-asc' | 'price-desc' | 'rating' | 'newest'

/** GET /api/products ve /api/search filtreleri */
export interface ProductQuery {
  type?: ProductType
  category?: string
  brand?: string[]
  city?: string[]
  q?: string
  minPrice?: number
  maxPrice?: number
  minRating?: number
  tag?: string
  sort?: SortOption
  page?: number
  limit?: number
}

export type ProductList = Paginated<Product>
