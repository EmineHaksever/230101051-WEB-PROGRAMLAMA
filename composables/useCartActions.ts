// Sepete ekleme ve favori işlemleri: store işlemine bildirim ve mini sepet açılmasını ekler.
import type { Product, ProductVariant } from '~/types'

export function useCartActions() {
  const cart = useCartStore()
  const favorites = useFavoritesStore()
  const ui = useUiStore()
  const toast = useToast()

  async function addToCart(product: Product, variant?: ProductVariant, quantity = 1): Promise<void> {
    const chosen = variant ?? product.variants[0]
    if (!chosen) return
    try {
      await cart.add(product, chosen, quantity)
      toast.success(`${product.title} sepete eklendi.`)
      ui.openDrawer('miniCart')
    } catch (err) {
      toast.error(authErrorMessageOf(err))
    }
  }

  async function toggleFavorite(product: Product): Promise<void> {
    try {
      const added = await favorites.toggle(product.id)
      if (added === true) toast.success('Favorilere eklendi.')
      if (added === false) toast.info('Favorilerden çıkarıldı.')
    } catch (err) {
      toast.error(authErrorMessageOf(err))
    }
  }

  return { addToCart, toggleFavorite }
}
