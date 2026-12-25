// checkout-step middleware: ödeme adımlarını sırayla zorunlu kılar (bilgiler → ekstralar → ödeme).
// Önceki adım tamamlanmadan sonraki adıma doğrudan adresle girilemez.
import type { CheckoutStep } from '~/stores/checkout'

const steps: Array<{ path: string; step: CheckoutStep }> = [
  { path: '/odeme', step: 'info' },
  { path: '/odeme/ekstralar', step: 'extras' },
  { path: '/odeme/onay', step: 'payment' }
]

export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return
  const checkout = useCheckoutStore()
  checkout.restore()
  const index = steps.findIndex((s) => s.path === to.path.replace(/\/$/, ''))
  for (let i = 0; i < index; i++) {
    const prev = steps[i]
    if (prev && !checkout.isCompleted(prev.step)) return navigateTo(prev.path)
  }
})
