// auth middleware: yalnızca giriş yapmış kullanıcıların girebileceği sayfalar (hesabım, ödeme, sipariş).
// Giriş yoksa /giris sayfasına, dönüş adresini ?redirect= ile taşıyarak yönlendirir.
export default defineNuxtRouteMiddleware(async (to) => {
  // Bu sayfalar CSR çalışır; sunucuda oturum bilgisi olmadığı için kontrol tarayıcıda yapılır.
  if (import.meta.server) return
  const auth = useAuthStore()
  await auth.waitUntilReady()
  if (!auth.isLoggedIn) {
    useUiStore().toast('Bu sayfayı görmek için giriş yapın.', 'info')
    return navigateTo({ path: '/giris', query: { redirect: to.fullPath } })
  }
})
