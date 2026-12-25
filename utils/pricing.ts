// Fiyat kuralları: sepet ve ödeme adımlarında aynı hesap kullanılır (örnek tutarlar, gerçek değil).
import type { CartItem, CheckoutExtras, Coupon } from '~/types'

export const SERVICE_FEE = 49
export const EXTRA_PRICES = {
  ticketProtection: 149,
  flexibleChange: 99,
  sms: 15
} as const

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
}

/** İndirim kodunun sepete etkisi. Koşul sağlanmıyorsa nedenini döner. */
export function couponDiscount(coupon: Coupon | null, items: CartItem[]): { amount: number; reason: string } {
  if (!coupon) return { amount: 0, reason: '' }
  const eligible = coupon.type === 'all' ? items : items.filter((i) => i.type === coupon.type)
  const base = cartSubtotal(eligible)
  if (!eligible.length) return { amount: 0, reason: 'Sepette bu kodun geçerli olduğu ürün yok.' }
  if (base < coupon.minTotal) return { amount: 0, reason: `Bu kod en az ${coupon.minTotal} TL tutarındaki sepetlerde geçerli.` }
  const raw = coupon.kind === 'percent' ? (base * coupon.value) / 100 : coupon.value
  const capped = coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw
  return { amount: Math.min(Math.round(capped), base), reason: '' }
}

export function extrasTotal(extras: CheckoutExtras, passengerCount: number): number {
  return (
    (extras.ticketProtection ? EXTRA_PRICES.ticketProtection * Math.max(1, passengerCount) : 0) +
    (extras.flexibleChange ? EXTRA_PRICES.flexibleChange : 0) +
    (extras.delivery === 'email-sms' ? EXTRA_PRICES.sms : 0)
  )
}
