// cart-not-empty middleware: sepet boşken ödeme adımlarına girilmesini engeller, sepete geri gönderir.
export default defineNuxtRouteMiddleware(async () => {
  if (import.meta.server) return
  const auth = useAuthStore()
  await auth.waitUntilReady()
  const cart = useCartStore()
  if (cart.isEmpty) {
    useUiStore().toast('Sepetiniz boş. Önce bir ürün ekleyin.', 'warning')
    return navigateTo('/sepet')
  }
})
