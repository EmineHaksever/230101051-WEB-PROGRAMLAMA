<script setup lang="ts">
import type { Brand, HomeContent, ProductType } from '~/types'

const props = defineProps<{ type: ProductType; data: HomeContent; brands: Brand[] }>()
const catalog = useCatalogStore()
const route = useRoute()
const copy = computed(() => verticals[props.type])
const tabs = computed(() => verticalTabs(props.type, props.data))
const cars = computed(() => props.data.lastMinute.filter(p => p.type === 'car'))
const routes = computed(() => {
  const filtered = props.data.popularRoutes.filter(r => r.type === props.type)
  return props.type === 'hotel' && !filtered.length ? props.data.popularRoutes : filtered
})
const showAll = computed(() => route.query.firmalar === 'tumu' || props.brands.length <= 5)
const moreTo = computed(() => showAll.value ? undefined : route.path + '?firmalar=tumu#firmalar')
const hasFirst = computed(() => props.type === 'hotel' || props.data.campaigns.length ||
  (props.type === 'ferry' && (props.brands.length || routes.value.length)))
</script>

<template>
  <div>
    <div v-if="hasFirst" class="container hsx hsx--first">
      <PersonalDeals v-if="type === 'hotel' || data.campaigns.some(c => c.code && c.type !== 'all')" :campaigns="data.campaigns" />
      <VerticalRoutes v-if="type === 'hotel'" mode="hotel" :cities="data.cities" title="Popüler Rotalar" :routes="routes" />
      <CampaignCarousel v-if="data.campaigns.length" :campaigns="data.campaigns" />
      <template v-if="type === 'ferry'">
        <BrandShowcase id="firmalar" :title="copy.brandTitle" :brands="brands" :more-to="moreTo" />
        <VerticalRoutes mode="ferry" :route-width="400" title="Popüler Feribot Rotaları" :routes="routes" />
      </template>
    </div>
    <PrivilegesSection class="hsx__band" />
    <div class="container hsx">
      <VerticalRoutes v-if="type === 'ferry'" mode="islands" title="Popüler Feribot Rotaları" :routes="routes" />
      <section v-if="type === 'hotel'">
        <SectionHeader title="Otel Temaları" />
        <div class="themes">
          <NuxtLink v-for="theme in verticalThemes" :key="theme.label" :to="theme.to">
            <BaseIcon :name="theme.icon" :size="40" />
            {{ theme.label }}
            <span>{{ theme.description }}</span>
          </NuxtLink>
        </div>
      </section>
      <template v-if="type === 'bus'">
        <VerticalRoutes mode="bus" :cities="data.cities" title="Popüler Otobüs Bileti Rotaları" :routes="routes" />
        <LastMinuteDeals v-if="data.lastMinute.length" :products="data.lastMinute" />
      </template>
      <VerticalCarRail v-if="type === 'car'" :fallback="cars" />
      <BrandShowcase v-if="type !== 'hotel' && type !== 'ferry'" id="firmalar"
        :title="copy.brandTitle" :brands="brands" :more-to="moreTo" />
      <MembershipBanner v-if="type !== 'ferry'" />
      <VerticalRoutes mode="flight" v-if="type === 'flight'" title="Popüler Rotalar" :routes="routes" />
      <VerticalRoutes v-if="type === 'bus' || type === 'car'" :mode="type === 'bus' ? 'destinations' : 'car'"
        :title="type === 'bus' ? 'Popüler Varış Noktaları' : 'Popüler Lokasyonlar'" :routes="routes" />
      <LinkDirectory :title="copy.directory" :tabs="tabs" />
      <AppDownloadBanner v-if="type !== 'ferry'" />
      <BlogSection v-if="data.blogPosts.length" :posts="data.blogPosts" />
      <AppDownloadBanner v-if="type === 'ferry'" />
      <ClientOnly>
        <ProductRail v-if="type !== 'ferry' && catalog.recentlyViewed.length" title="Son baktıklarınız" :products="catalog.recentlyViewed" />
      </ClientOnly>
      <WhyTurnaSection :title="copy.title" :intro="copy.intro" />
      <FaqSection v-if="type !== 'hotel'" :title="copy.faqTitle" :items="copy.items" />
    </div>
  </div>
</template>

<style scoped>
.hsx { display: flex; flex-direction: column; gap: var(--section-gap); padding-top: var(--section-gap); }
.hsx--first { gap: 40px; padding-top: 40px; }
.hsx__band { margin-top: var(--section-gap); }
@media (max-width: 767px) { .hsx--first { gap: 32px; padding-top: 24px; } }
.themes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
.themes a { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; min-height: 200px; padding: 12px; background: #f5f5f9; border-radius: 10px; text-align: center; font-size: 18px; line-height: 26px; font-weight: 600; }
.themes svg { box-sizing: content-box; padding: 10px; color: #01007f; }
.themes span { color: #585b5e; font-size: 16px; line-height: 21px; font-weight: 400; }
@media (max-width: 1023px) { .themes { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 540px) { .themes { grid-template-columns: 1fr; } }
.themes a:hover { color: var(--c-primary); }
</style>
