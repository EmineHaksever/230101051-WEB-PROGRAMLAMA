// Ürün tanıtım sayfalarının (uçak, otel, otobüs, araç, feribot) ortak verisi: ana sayfa bölümleri ve o ürünün firmaları.
import type { Brand, HomeContent, ProductType } from '~/types'

export async function useLandingData(type: ProductType) {
  const home = useApiData<HomeContent>('home', '/home')
  const brands = useApiData<Brand[]>(`brands-${type}`, '/brands', { type })
  await Promise.all([home, brands])
  return { data: home.data, pending: home.pending, error: home.error, refresh: home.refresh, brands: brands.data }
}
