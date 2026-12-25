// Ürün verisi composable'ları: liste, detay, benzer ürünler ve API yorumları (SSR uyumlu).
import type { Paginated, Product, Review } from '~/types'
import type { ApiQuery } from './useApi'

export function useProductList(key: MaybeRefOrGetter<string>, query: MaybeRefOrGetter<ApiQuery>) {
  return useApiData<Paginated<Product>>(key, '/products', query)
}

export function useSearchResults(query: MaybeRefOrGetter<ApiQuery>) {
  return useApiData<Paginated<Product>>(() => `search-${JSON.stringify(toValue(query))}`, '/search', query)
}

export function useProduct(id: MaybeRefOrGetter<string>) {
  return useApiData<Product>(() => `product-${toValue(id)}`, () => `/products/${toValue(id)}`)
}

export function useSimilarProducts(id: MaybeRefOrGetter<string>) {
  return useApiData<Product[]>(() => `similar-${toValue(id)}`, () => `/products/${toValue(id)}/similar`)
}

export function useProductReviews(id: MaybeRefOrGetter<string>, page: MaybeRefOrGetter<number>) {
  return useApiData<Paginated<Review>>(() => `reviews-${toValue(id)}-${toValue(page)}`, () => `/products/${toValue(id)}/reviews`, () => ({ page: toValue(page), limit: 5 }))
}
