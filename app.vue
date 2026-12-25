<script setup lang="ts">
// Uygulama kökü: sayfa iskeleti (layout), sayfa ve tüm sayfalarda ortak pencereler.
// Kategori/marka listesi burada bir kez yüklenir; SSR sayfalarında sunucuda doldurulup tarayıcıya aktarılır.
// Başlık şablonu: sayfa başlığı yoksa (ör. CSR kabuğu) yalnızca site adı yazılır
useHead({ titleTemplate: (title) => (title ? `${title} · Turna Klon` : 'Turna Klon') })
const catalog = useCatalogStore()
await useAsyncData('catalog', () => catalog.load(), { server: true })
</script>

<template>
  <NuxtLoadingIndicator color="#55339e" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <ClientOnly>
    <MiniCart />
    <MobileMenu />
    <LoginModal />
    <QuickViewModal />
    <AddressModal />
    <BookingLookupModal />
    <CurrencyModal />
    <ToastStack />
    <CookieBanner />
  </ClientOnly>
</template>
