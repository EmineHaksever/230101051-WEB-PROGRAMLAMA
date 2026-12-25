<script setup lang="ts">
// SAYFA: Ana sayfa (SSR). Bölüm sırası Turna'nın ana sayfasıyla aynıdır:
// arama alanı → sana özel fırsatlar → kampanyalar → ayrıcalıklar → popüler lokasyonlar → popüler rotalar
// → son dakika fırsatları → şehir rehberi → üyelik bandı → uygulama bandı → blog → neden Turna.
// Değişen içerik (kampanya, şehir, rota, son dakika, blog) tek istekte GET /api/home'dan gelir.
import type { HomeContent } from '~/types'

const { data, pending, error, refresh } = await useApiData<HomeContent>('home', '/home')
const catalog = useCatalogStore()
onMounted(() => catalog.loadRecent())
const hasContent = computed(() => hasHomeContent(data.value))

useSeoPage({
  title: 'Fırsatlara Seyahat Et | Turna',
  description: 'Uçuş, otel, otobüs, araç ve feribotu tek sepette karşılaştırın. Ders projesi olarak hazırlanmış Turna arayüz klonu.',
  photo: 9129698
})
</script>

<template>
  <div class="home">
    <SearchHero />
    <div v-if="error" class="container section">
      <ErrorState :message="apiErrorMessage(error)" @retry="refresh()" />
    </div>
    <div v-else-if="pending && !data" class="container home__skel-wrap">
      <BaseSkeleton height="150px" radius="10px" />
      <div class="home__skel"><BaseSkeleton v-for="i in 4" :key="i" height="280px" radius="10px" /></div>
    </div>
    <HomeSections v-else-if="data && hasContent" :data="data" />
    <div v-else-if="data && !hasContent" class="container section">
      <EmptyState icon="search" title="Şu anda gösterilecek içerik yok" text="Kampanya ve fırsatlar birazdan burada görünecek." />
    </div>
  </div>
</template>

<style scoped>
.home { overflow-x: clip; }
.home__skel-wrap { display: flex; flex-direction: column; gap: 40px; padding-top: 40px; }
.home__skel { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
@media (max-width: 767px) { .home__skel { grid-template-columns: 1fr; } }
</style>
