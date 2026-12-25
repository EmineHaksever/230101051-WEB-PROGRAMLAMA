<script setup lang="ts">
import type { Brand, City, HomeContent } from '~/types'

definePageMeta({ sideRail: true })

const route = useRoute()
const [cities, buses, home, brands] = await Promise.all([
  useApiData<City[]>('destination-cities', '/cities'),
  useDestinationProducts('bus'),
  useApiData<HomeContent>('home', '/home'),
  useApiData<Brand[]>('brands-bus', '/brands', { type: 'bus' })
])
if (!cities.data.value || !buses.data.value) {
  throw createError({ statusCode: 502, message: 'Sefer bilgileri alınamadı' })
}
// Bazı terminaller (Bursa gibi) yalnızca seferlerde yer alıyor.
const names = new Map(cities.data.value.map(c => [c.slug, c.name]))
for (const p of buses.data.value) {
  for (const name of [p.from, p.to]) if (name) names.set(slugify(name), name)
}
const slug = String(route.params.rota)
const origin = [...names.keys()].find(key => slug.startsWith(key + '-') && names.has(slug.slice(key.length + 1)))
const from = origin && names.get(origin)
const to = origin && names.get(slug.slice(origin.length + 1))
if (!from || !to) throw createError({ statusCode: 404, message: 'Rota bulunamadı' })

const title = from + ' - ' + to
useSeoPage({
  title: title + ' Otobüs Bileti Fırsatları',
  description: title + ' otobüs seferlerini kalkış saati, yolculuk süresi ve fiyata göre karşılaştırın.'
})
const departures = buses.data.value.filter(p => p.from === from)
const direct = departures.filter(p => p.to === to)
const companies = brands.data.value?.filter(b => direct.some(p => p.brandSlug === b.slug)) ?? []
const times = direct.flatMap(p => p.time ? [p.time] : []).sort()
const distances = direct.flatMap(p => [p.description, p.subtitle, ...p.features].join(' ').match(/\b\d+(?:[.,]\d+)?\s*km\b/i) ?? [])
const facts = [
  ['Mesafe', distances[0]],
  ['Süre', [...new Set(direct.map(p => formatDuration(p.duration)).filter(Boolean))].join(' / ')],
  ['İlk sefer', times[0]],
  ['Son sefer', times[times.length - 1]],
  ['En ucuz bilet', direct[0] && formatPrice(direct[0].price)]
]
const options = [
  { label: 'Uçak', type: 'flight', q: from + ' ' + to },
  { label: 'Araç kiralama', type: 'car', q: from },
  { label: 'Feribot', type: 'ferry', q: from + ' ' + to }
]
const faq = [
  { q: title + ' biletlerini fiyata göre nasıl karşılaştırırım?', a: 'Seferler en düşük fiyattan başlar. Bilet ayrıntılarında koltuk seçeneklerini ve ücretlerini inceleyebilirsiniz.' },
  { q: 'İlk ve son sefer saatleri hangi güne ait?', a: 'Özette tüm listelenen doğrudan seferlerin kalkış saatleri karşılaştırılır. Yolculuk gününü bilet kartından kontrol edin.' },
  { q: 'Aradığım güzergâhta sefer yoksa ne göreceğim?', a: from + ' çıkışlı başka seferler varsa varış şehirleriyle birlikte gösterilir. Bu biletler ' + to + ' varışlı değildir.' }
]
const content = home.data
</script>

<template>
  <div>
    <SearchHero type="bus" :title="title + ' Otobüs Bileti Fırsatları'" :initial-from="from" :initial-to="to" landing />
    <div class="container journey">
      <BreadcrumbTrail :items="[{ label: 'Otobüs Bileti', to: '/otobus-bileti' }, { label: title, to: route.path }]" />
      <ErrorState v-if="home.error.value" :message="apiErrorMessage(home.error.value)" @retry="home.refresh()" />
      <BaseSkeleton v-else-if="home.pending.value && !content" height="180px" radius="12px" />
      <PersonalDeals v-if="content" :campaigns="content.campaigns" />
      <section>
        <SectionHeader :title="'En Ucuz ' + title + ' Otobüs Biletleri'" />
        <p v-if="!direct.length && departures.length">Bu rotada sefer bulunamadı. {{ from }} çıkışlı diğer seferleri inceleyebilirsiniz.</p>
        <BusTripResults :trips="direct.length ? direct : departures" :loading="buses.pending.value" :error="buses.error.value ? apiErrorMessage(buses.error.value) : ''" @retry="buses.refresh()" />
      </section>
      <section>
        <SectionHeader :title="title + ' Seyahat Bilgileri'" />
        <dl>
          <div v-for="[label,value] in facts" :key="label"><dt>{{ label }}</dt><dd>{{ value || 'Belirtilmemiş' }}</dd></div>
        </dl>
      </section>
      <CampaignCarousel v-if="content?.campaigns.length" :campaigns="content.campaigns" />
      <section v-for="(city,index) in [from,to]" :key="index">
        <SectionHeader :title="city + ' Otogarları'" />
        <p>{{ city }} Otogarı · {{ index === 0 ? 'Binişten önce biletinizdeki kalkış noktasıyla peron ekranındaki firma ve saat bilgisini karşılaştırın.' : 'Şehir merkezine devam edecekseniz varış saatinize uygun toplu taşıma seçeneklerini önceden kontrol edin.' }}</p>
      </section>
      <BrandShowcase v-if="companies.length" :title="title + ' Arası Seferi Olan Otobüs Firmaları'" :brands="companies" />
      <section v-else>
        <SectionHeader :title="title + ' Arası Seferi Olan Otobüs Firmaları'" />
        <p>Bu rota için firma bilgisi bulunamadı.</p>
      </section>
      <section>
        <SectionHeader title="Diğer Seyahat Seçenekleri" />
        <nav>
          <NuxtLink v-for="o in options" :key="o.type" :to="{ path: '/arama', query: { type: o.type, q: o.q } }">
            {{ o.type === 'car' ? from : title }} · {{ o.label }}
          </NuxtLink>
        </nav>
      </section>
      <BlogSection v-if="content?.blogPosts.length" :posts="content.blogPosts" />
      <FaqSection :title="title + ' Otobüs Bileti ile İlgili Sorular'" :items="faq" />
    </div>
  </div>
</template>

<style scoped>
.journey { padding-block:20px 60px; display:grid; grid-template-columns:minmax(0,1fr); gap:40px }
dl,nav { display:flex; flex-wrap:wrap; gap:12px }
dl div,nav a { flex:1 1 155px; background:#f1f6ff; border-radius:12px; padding:20px; color:#183666 }
nav a:hover { text-decoration:underline }
dd { font-weight:700; margin-top:8px; font-size:18px }
p { line-height:1.6; margin-bottom:14px }
</style>
