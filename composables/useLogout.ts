// Çıkış akışı: oturumu kapatır, bilgi verir ve ana sayfaya döner. Header, mobil menü ve hesap sayfalarının sol menüsü aynı fonksiyonu kullanır.
export function useLogout(): () => Promise<void> {
  const auth = useAuthStore()
  const toast = useToast()
  return async () => {
    await auth.logout()
    toast.info('Çıkış yaptınız.')
    await navigateTo('/')
  }
}
