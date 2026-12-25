// Sayfa tarayıcıda canlandı (hydration bitti) mı? Kullanıcıya özel durumu (favori kalbi gibi) SSR çıktısıyla
// çakışmadan göstermek için: sunucu ve ilk istemci çizimi aynı kalır, ardından gerçek durum görünür.
export function useHydrated(): Ref<boolean> {
  const hydrated = ref(false)
  onMounted(() => { hydrated.value = true })
  return hydrated
}
