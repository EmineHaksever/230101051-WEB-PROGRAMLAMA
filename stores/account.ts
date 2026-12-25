// Hesap store: üyenin adresleri, siparişleri ve yorumları (Firestore addresses / orders / reviews koleksiyonları).
import { defineStore } from 'pinia'
import type { Address, AddressInput, Order, Review, UserReviewInput } from '~/types'

export const useAccountStore = defineStore('account', () => {
  const addresses = ref<Address[]>([])
  const orders = ref<Order[]>([])
  const reviews = ref<Review[]>([])
  const loading = ref(false)

  const auth = useAuthStore()
  const uid = (): string => {
    if (!auth.user) throw new Error('Giriş yapılmamış')
    return auth.user.uid
  }
  const defaultAddress = computed(() => addresses.value.find((a) => a.isDefault) ?? addresses.value[0] ?? null)

  async function run<T>(task: () => Promise<T>): Promise<T> {
    loading.value = true
    try {
      return await task()
    } finally {
      loading.value = false
    }
  }

  const loadAddresses = () => run(async () => { addresses.value = await useBackend().data.listAddresses(uid()) })
  const loadOrders = () => run(async () => { orders.value = await useBackend().data.listOrders(uid()) })
  const loadReviews = () => run(async () => { reviews.value = await useBackend().data.listUserReviews(uid()) })

  async function getOrder(id: string): Promise<Order | null> {
    return run(() => useBackend().data.getOrder(uid(), id))
  }

  async function saveAddress(input: AddressInput, id?: string): Promise<Address> {
    const saved = await useBackend().data.saveAddress(uid(), input, id)
    await loadAddresses()
    return saved
  }

  async function deleteAddress(id: string): Promise<void> {
    await useBackend().data.deleteAddress(uid(), id)
    addresses.value = addresses.value.filter((a) => a.id !== id)
  }

  async function cancelOrder(id: string): Promise<void> {
    await useBackend().data.cancelOrder(uid(), id)
    orders.value = orders.value.map((o) => (o.id === id ? { ...o, status: 'cancelled' } : o))
  }

  async function addReview(input: UserReviewInput): Promise<Review> {
    const review = await useBackend().data.addReview(uid(), auth.displayName || 'Üye', input)
    reviews.value = [...reviews.value, review]
    return review
  }

  async function deleteReview(id: string): Promise<void> {
    await useBackend().data.deleteReview(uid(), id)
    reviews.value = reviews.value.filter((r) => r.id !== id)
  }

  return { addresses, orders, reviews, loading, defaultAddress, loadAddresses, loadOrders, loadReviews, getOrder, saveAddress, deleteAddress, cancelOrder, addReview, deleteReview }
})
