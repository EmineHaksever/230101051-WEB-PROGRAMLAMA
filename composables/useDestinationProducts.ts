import type { Paginated, Product } from '~/types'

// Yerel filtreler ve rota özeti için API'nin tüm sayfalarını birleştir.
export function useDestinationProducts(type: 'bus' | 'hotel', city?: string) {
  // await sonrasında da useRuntimeConfig çalışsın diye her istek Nuxt bağlamında yapılır (60'tan fazla üründe 2. sayfa)
  const nuxtApp = useNuxtApp()
  return useAsyncData(`destination:${type}:${city ?? ''}`, async () => {
    const items: Product[] = []
    for (let page = 1; ; page++) {
      const result = await nuxtApp.runWithContext(() => apiFetch<Paginated<Product>>('/products', {
        type, city, page, limit: 60, sort: type === 'bus' ? 'price-asc' : undefined
      }))
      items.push(...result.items)
      if (page >= result.pagination.totalPages) return items
    }
  })
}
