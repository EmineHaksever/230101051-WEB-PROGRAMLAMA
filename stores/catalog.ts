// Katalog store: kategori ve marka listeleri (API'den bir kez alınır, SSR'da sunucuda doldurulup tarayıcıya aktarılır)
// ve son incelenen ürünler.
import { defineStore } from 'pinia'
import type { Brand, Category, Product } from '~/types'

export const useCatalogStore = defineStore('catalog', () => {
  const categories = ref<Category[]>([])
  const brands = ref<Brand[]>([])
  const loaded = ref(false)
  const recentlyViewed = ref<Product[]>([])

  const categoryBySlug = (slug: string): Category | undefined => categories.value.find((c) => c.slug === slug)
  const brandBySlug = (slug: string): Brand | undefined => brands.value.find((b) => b.slug === slug)

  /** Kategori ve markaları yükler (zaten yüklüyse tekrar istemez) */
  async function load(): Promise<boolean> {
    if (loaded.value) return true
    const [cats, brandList] = await Promise.all([apiFetch<Category[]>('/categories'), apiFetch<Brand[]>('/brands')])
    categories.value = cats
    brands.value = brandList
    loaded.value = true
    return true
  }

  function loadRecent(): void {
    if (!import.meta.client) return
    try {
      recentlyViewed.value = JSON.parse(localStorage.getItem('turna-nuxt:recent') ?? '[]') as Product[]
    } catch {
      recentlyViewed.value = []
    }
  }

  /** Ürün detayına girilince çağrılır; en fazla 8 ürün tutulur */
  function addRecent(product: Product): void {
    if (!import.meta.client) return
    recentlyViewed.value = [product, ...recentlyViewed.value.filter((p) => p.id !== product.id)].slice(0, 8)
    localStorage.setItem('turna-nuxt:recent', JSON.stringify(recentlyViewed.value))
  }

  return { categories, brands, loaded, recentlyViewed, categoryBySlug, brandBySlug, load, loadRecent, addRecent }
})
