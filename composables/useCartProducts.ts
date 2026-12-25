// Sepetteki kalemlerin ürün ayrıntılarını (uçuş saatleri, havalimanları, paket özellikleri) Express API'den getirir.
// Rezervasyon adımlarında soldaki paket özeti ve sağdaki uçuş kartı için kullanılır. Sonuç useState ile paylaşılır.
import type { Product } from '~/types'

export function useCartProducts() {
  const cart = useCartStore()
  const products = useState<Record<string, Product>>('cart-products', () => ({}))
  const loading = ref(false)

  async function load(): Promise<void> {
    const ids = [...new Set(cart.items.map((i) => i.productId))].filter((id) => !products.value[id])
    if (!ids.length) return
    loading.value = true
    await Promise.all(ids.map(async (id) => {
      try {
        products.value = { ...products.value, [id]: await apiFetch<Product>(`/products/${id}`) }
      } catch {
        // API kapalıysa sepetteki kısa bilgilerle devam edilir
      }
    }))
    loading.value = false
  }

  onMounted(load)
  watch(() => cart.items.length, load)
  return { products, loading, load }
}
