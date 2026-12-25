// Ödeme store: çok adımlı ödeme akışının verisi (yolcu/iletişim/fatura adresi -> ek hizmetler -> ödeme).
// Sayfa yenilenince kaybolmasın diye sessionStorage'da tutulur. Son adımda siparişi oluşturur.
import { defineStore } from 'pinia'
import type { AddressInput, CheckoutExtras, ContactInfo, Order, Passenger } from '~/types'

const KEY = 'turna-nuxt:checkout'

export type CheckoutStep = 'info' | 'extras' | 'payment'

interface CheckoutState {
  passengers: Passenger[]
  contact: ContactInfo
  billingAddress: AddressInput | null
  extras: CheckoutExtras
  completed: CheckoutStep[]
}

const emptyPassenger = (): Passenger => ({ firstName: '', lastName: '', gender: '', birthDate: '', tcNo: '' })

export const useCheckoutStore = defineStore('checkout', () => {
  const passengers = ref<Passenger[]>([emptyPassenger()])
  const contact = ref<ContactInfo>({ email: '', phone: '' })
  const billingAddress = ref<AddressInput | null>(null)
  const extras = ref<CheckoutExtras>({ delivery: 'email', ticketProtection: false, flexibleChange: false })
  const completed = ref<CheckoutStep[]>([])

  const cart = useCartStore()
  /** Yolcu sayısı: "kişi" birimli ürünlerdeki en yüksek adet (en az 1) */
  const passengerCount = computed(() => Math.max(1, ...cart.items.filter((i) => i.unit === 'kişi').map((i) => i.quantity)))
  const extrasAmount = computed(() => extrasTotal(extras.value, passengerCount.value))
  const grandTotal = computed(() => (cart.isEmpty ? 0 : cart.total + extrasAmount.value + SERVICE_FEE))

  function save(): void {
    if (!import.meta.client) return
    const state: CheckoutState = { passengers: passengers.value, contact: contact.value, billingAddress: billingAddress.value, extras: extras.value, completed: completed.value }
    sessionStorage.setItem(KEY, JSON.stringify(state))
  }

  function restore(): void {
    if (!import.meta.client) return
    try {
      const raw = sessionStorage.getItem(KEY)
      if (!raw) return
      const state = JSON.parse(raw) as CheckoutState
      passengers.value = state.passengers
      contact.value = state.contact
      billingAddress.value = state.billingAddress
      extras.value = state.extras
      completed.value = state.completed
    } catch {
      sessionStorage.removeItem(KEY)
    }
  }

  /** Yolcu formlarının sayısını sepetteki kişi sayısına eşitler */
  function syncPassengerCount(): void {
    const n = passengerCount.value
    while (passengers.value.length < n) passengers.value.push(emptyPassenger())
    if (passengers.value.length > n) passengers.value = passengers.value.slice(0, n)
  }

  function completeStep(step: CheckoutStep): void {
    if (!completed.value.includes(step)) completed.value.push(step)
    save()
  }

  function isCompleted(step: CheckoutStep): boolean {
    return completed.value.includes(step)
  }

  function reset(): void {
    passengers.value = [emptyPassenger()]
    contact.value = { email: '', phone: '' }
    billingAddress.value = null
    extras.value = { delivery: 'email', ticketProtection: false, flexibleChange: false }
    completed.value = []
    if (import.meta.client) sessionStorage.removeItem(KEY)
  }

  /** Simüle ödeme: gerçek ödeme yapılmaz, sipariş arka uca kaydedilir ve sepet boşaltılır */
  async function placeOrder(uid: string): Promise<Order> {
    if (!billingAddress.value) throw new Error('Fatura adresi eksik')
    const pnr = Array.from({ length: 6 }, () => 'ABCDEFGHJKLMNPRSTUVYZ23456789'.charAt(Math.floor(Math.random() * 29))).join('')
    const order: Omit<Order, 'id'> = {
      pnr,
      userId: uid,
      items: cart.items.map((i) => ({ ...i })),
      passengers: passengers.value.map((p) => ({ ...p })),
      contact: { ...contact.value },
      billingAddress: { ...billingAddress.value },
      extras: { ...extras.value },
      paymentMethod: 'demo',
      subtotal: cart.subtotal,
      discount: cart.discount,
      extrasTotal: extrasAmount.value,
      serviceFee: SERVICE_FEE,
      total: grandTotal.value,
      couponCode: cart.couponCode,
      status: 'confirmed',
      createdAt: new Date().toISOString()
    }
    const saved = await useBackend().data.createOrder(order)
    await cart.clear()
    reset()
    return saved
  }

  return { passengers, contact, billingAddress, extras, completed, passengerCount, extrasAmount, grandTotal, save, restore, syncPassengerCount, completeStep, isCompleted, reset, placeOrder }
})
