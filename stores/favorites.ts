// Favoriler store: üyenin favori ürün kimlikleri (Firestore favorites/{uid}). Giriş yapmamışsa giriş penceresi açılır.
import { defineStore } from 'pinia'

export const useFavoritesStore = defineStore('favorites', () => {
  const ids = ref<string[]>([])
  const ownerUid = ref<string | null>(null)

  const count = computed(() => ids.value.length)
  const isFavorite = (productId: string): boolean => ids.value.includes(productId)

  async function onAuthChange(uid: string | null): Promise<void> {
    ownerUid.value = uid
    ids.value = uid ? ((await useBackend().data.getFavorites(uid))?.productIds ?? []) : []
  }

  /** Favoriye ekler/çıkarır; sonucu (eklendi mi) döner. Üye değilse null döner ve giriş penceresini açar. */
  async function toggle(productId: string): Promise<boolean | null> {
    const ui = useUiStore()
    if (!ownerUid.value) {
      ui.toast('Favorilere eklemek için giriş yapın.', 'info')
      ui.openLogin()
      return null
    }
    const added = !isFavorite(productId)
    ids.value = added ? [...ids.value, productId] : ids.value.filter((id) => id !== productId)
    await useBackend().data.saveFavorites(ownerUid.value, { productIds: ids.value, updatedAt: new Date().toISOString() })
    return added
  }

  return { ids, count, isFavorite, onAuthChange, toggle }
})
