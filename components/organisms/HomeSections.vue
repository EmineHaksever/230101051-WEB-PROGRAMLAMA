<script setup lang="ts">
// ORGANİZMA: Ana sayfa ve ürün sayfalarındaki (/otel, /otobus-bileti ...) bölüm dizisi, turna.com'daki sırayla:
// sana özel fırsatlar → kampanyalar → ayrıcalıklar → popüler lokasyonlar → popüler rotalar → son dakika
// → şehir rehberi → üyelik bandı → uygulama bandı → blog → (son baktıklarınız) → neden Turna.
// Veri sayfadan gelir (GET /api/home); bu bileşen yalnızca yerleştirir.
import type { HomeContent } from '~/types'

defineProps<{ data: HomeContent }>()
const catalog = useCatalogStore()
</script>

<template>
  <div>
    <div class="container hsx hsx--first">
      <PersonalDeals :campaigns="data.campaigns" />
      <CampaignCarousel :campaigns="data.campaigns" />
    </div>
    <PrivilegesSection class="hsx__band" />
    <div class="container hsx">
      <PopularLocations :cities="data.cities" />
      <PopularRoutes :routes="data.popularRoutes" />
      <LastMinuteDeals :products="data.lastMinute" />
      <CityGuide />
      <MembershipBanner />
      <AppDownloadBanner />
      <BlogSection :posts="data.blogPosts" />
      <ClientOnly>
        <ProductRail v-if="catalog.recentlyViewed.length" title="Son baktıklarınız" :products="catalog.recentlyViewed" />
      </ClientOnly>
      <WhyTurnaSection />
    </div>
  </div>
</template>

<style scoped>
/* Aralıklar turna.com'dan: arama alanı ile ilk kutu arası 40px, diğer bölümler arası 72px */
.hsx { display: flex; flex-direction: column; gap: var(--section-gap); padding-top: var(--section-gap); }
.hsx--first { gap: 40px; padding-top: 40px; }
.hsx__band { margin-top: var(--section-gap); }
@media (max-width: 767px) { .hsx--first { gap: 32px; padding-top: 24px; } }
</style>
