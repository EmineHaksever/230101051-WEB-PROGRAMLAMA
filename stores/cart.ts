// Sepet store: ürün ekleme/çıkarma, adet, indirim kodu ve toplamlar.
// Misafir sepeti localStorage'da, üye sepeti arka uçta (Firestore carts/{uid}) tutulur. Girişte ikisi birleştirilir.
import { defineStore } from 'pinia'
import type { Cart, CartItem, Coupon, Product, ProductVariant } from '~/types'

const GUEST_KEY = 'turna-nuxt:guest-cart'
const MAX_QUANTITY = 9

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  const couponCode = ref('')
  const coupon = ref<Coupon | null>(null)
  const ownerUid = ref<string | null>(null)

  const count = computed(() => items.value.reduce((sum, i) => sum + i.quantity, 0))
  const isEmpty = computed(() => items.value.length === 0)
  const subtotal = computed(() => cartSubtotal(items.value))
  const couponResult = computed(() => couponDiscount(coupon.value, items.value))
  const discount = computed(() => couponResult.value.amount)
  const total = computed(() => Math.max(0, subtotal.value - discount.value))

  function readGuest(): Cart | null {
    try {
      const raw = localStorage.getItem(GUEST_KEY)
      return raw ? (JSON.parse(raw) as Cart) : null
    } catch {
      return null
    }
  }

  function snapshot(): Cart {
    return { items: items.value, couponCode: couponCode.value, updatedAt: new Date().toISOString() }
  }

  async function persist(): Promise<void> {
    if (!import.meta.client) return
    if (ownerUid.value) await useBackend().data.saveCart(ownerUid.value, snapshot())
    else localStorage.setItem(GUEST_KEY, JSON.stringify(snapshot()))
  }

  /** Aynı ürün+seçenek varsa adetleri toplar */
  function merge(base: CartItem[], extra: CartItem[]): CartItem[] {
    const result = base.map((i) => ({ ...i }))
    for (const item of extra) {
      const same = result.find((r) => r.productId === item.productId && r.variantId === item.variantId)
      if (same) same.quantity = Math.min(MAX_QUANTITY, same.quantity + item.quantity)
      else result.push(item)
    }
    return result
  }

  async function restoreCoupon(code: string): Promise<void> {
    coupon.value = null
    couponCode.value = ''
    if (!code) return
    try {
      coupon.value = await apiFetch<Coupon>(`/coupons/${encodeURIComponent(code)}`)
      couponCode.value = coupon.value.code
    } catch {
      // Kod artık geçerli değilse sessizce kaldırılır
    }
  }

  /** Giriş/çıkışta auth store çağırır */
  async function onAuthChange(uid: string | null): Promise<void> {
    if (uid) {
      const remote = await useBackend().data.getCart(uid)
      const guest = readGuest()
      items.value = merge(remote?.items ?? [], guest?.items ?? [])
      ownerUid.value = uid
      await restoreCoupon(guest?.couponCode || remote?.couponCode || '')
      localStorage.removeItem(GUEST_KEY)
      if (guest?.items.length) await persist()
    } else {
      ownerUid.value = null
      const guest = readGuest()
      items.value = guest?.items ?? []
      await restoreCoupon(guest?.couponCode ?? '')
    }
  }

  async function add(product: Product, variant: ProductVariant, quantity = 1): Promise<CartItem> {
    const existing = items.value.find((i) => i.productId === product.id && i.variantId === variant.id)
    let item: CartItem
    if (existing) {
      existing.quantity = Math.min(MAX_QUANTITY, existing.quantity + quantity)
      item = existing
    } else {
      item = {
        id: `ci-${product.id}-${variant.id}`,
        productId: product.id,
        type: product.type,
        title: product.title,
        subtitle: product.subtitle,
        photo: product.photos[0] ?? 0,
        variantId: variant.id,
        variantName: variant.name,
        unitPrice: variant.price,
        unit: product.unit,
        quantity: Math.min(MAX_QUANTITY, quantity),
        addedAt: new Date().toISOString()
      }
      items.value.push(item)
    }
    await persist()
    return item
  }

  async function setQuantity(id: string, quantity: number): Promise<void> {
    const item = items.value.find((i) => i.id === id)
    if (!item) return
    item.quantity = Math.max(1, Math.min(MAX_QUANTITY, Math.round(quantity)))
    await persist()
  }

  async function remove(id: string): Promise<void> {
    items.value = items.value.filter((i) => i.id !== id)
    await persist()
  }

  async function clear(): Promise<void> {
    items.value = []
    coupon.value = null
    couponCode.value = ''
    await persist()
  }

  /** İndirim kodunu API'den doğrular. Başarısızsa hata mesajını döner. */
  async function applyCoupon(code: string): Promise<string> {
    const clean = code.trim().toLocaleUpperCase('tr-TR')
    if (!clean) return 'İndirim kodu girin.'
    try {
      const found = await apiFetch<Coupon>(`/coupons/${encodeURIComponent(clean)}`)
      const check = couponDiscount(found, items.value)
      if (check.reason) return check.reason
      coupon.value = found
      couponCode.value = found.code
      await persist()
      return ''
    } catch (err) {
      return apiErrorMessage(err)
    }
  }

  async function removeCoupon(): Promise<void> {
    coupon.value = null
    couponCode.value = ''
    await persist()
  }

  return { items, couponCode, coupon, count, isEmpty, subtotal, couponResult, discount, total, onAuthChange, add, setQuantity, remove, clear, applyCoupon, removeCoupon }
})
