// guest middleware: giriş, üye ol ve şifre sıfırlama sayfaları. Zaten giriş yapmış kullanıcıyı hesabına (ya da redirect adresine) gönderir.
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  const auth = useAuthStore()
  await auth.waitUntilReady()
  if (auth.isLoggedIn) {
    const redirect = typeof to.query.redirect === 'string' && to.query.redirect.startsWith('/') ? to.query.redirect : '/hesabim'
    return navigateTo(redirect)
  }
})
