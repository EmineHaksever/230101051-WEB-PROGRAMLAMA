<script setup lang="ts">
import type { City, PopularRoute } from '~/types'

const props = defineProps<{
  title: string
  routes: PopularRoute[]
  cities?: City[]
  mode?: 'bus' | 'flight' | 'destinations' | 'car' | 'ferry' | 'islands' | 'hotel'
  routeWidth?: number
}>()
const active = ref(0)
const domestic = ['Ankara', 'İstanbul', 'İzmir', 'Eskişehir', 'Antalya', 'Adana']
const destinations = ['İstanbul', 'Eskişehir', 'İzmir', 'Ankara', 'Antalya', 'Adana', 'Mardin']
const international = new Map<string, number>([
  ['Dubai', 38150772], ['Amsterdam', 38150772], ['Londra', 38307064], ['Lefkoşa', 38150772],
  ['Berlin', 38307064], ['Paris', 32622831], ['Barselona', 29428400], ['Roma', 5511881]
])
const price = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

function picture(name: string) {
  const slug = slugify(name)
  if (['antalya', 'erzurum', 'nevsehir'].includes(slug)) return '/images/turna/popular/' + slug + '.png'
  if (destinations.includes(name)) return '/images/turna/cities/' + slug + '.png'
}

interface Card {
  name: string
  to: string
  image?: string
  photo?: number
  bus?: PopularRoute
}

const islandTabs = ['Popüler Adalar', 'Popüler Lokasyonlar', 'Popüler Uluslararası Rotalar']
const ports = [
  ['Avşa Adası', 'Rodos', 'Midilli', 'Samos', 'Kos', 'Sakız Adası'],
  ['Çeşme', 'Yalova', 'Bursa', 'Gökçeada', 'Çanakkale', 'Gelibolu'],
  ['Çeşme → Sakız', 'Ayvalık → Midilli', 'Bodrum → Kos', 'Marmaris → Rodos', 'Kuşadası → Samos', 'Taşucu → Girne']
]
const seaPhotos = [18175885, 37476511, 38602955, 34342668, 38451492, 8922613]

const cards = computed<Card[]>(() => {
  if (!props.mode) return []
  if (props.mode === 'hotel' || props.mode === 'islands') {
    const hotel = props.mode === 'hotel'
    const names = hotel ? ['Çeşme', 'Bodrum', 'Kaş', 'Ürgüp', 'Fethiye', 'Marmaris'] : ports[active.value]
    return names.map((name, i) => {
      const city = props.cities?.find(c => c.name === name)
      const route = props.routes.find(r => r.from + ' → ' + r.to === name)
      const query = (name.split(' → ').pop() ?? name).replace(' Adası', '')
      return { name, photo: city?.photo ?? (name === 'Ürgüp' ? 10244848 : seaPhotos[i]),
        to: city ? '/otel/' + city.slug : route ? verticalRoutePath(route) : verticalSearch(hotel ? 'hotel' : 'ferry', query) }
    })
  }
  if (props.mode === 'bus' || props.mode === 'ferry') {
    const ferry = props.mode === 'ferry'
    return (ferry ? props.routes.slice(0, 3) : props.routes).map((bus, i) => ({
      name: bus.to, bus, to: verticalRoutePath(bus),
      image: picture(bus.to) ?? picture(bus.from),
      photo: ferry ? seaPhotos[i] : props.cities?.find(city => city.name === bus.to)?.photo
    }))
  }
  if (props.mode === 'flight' && active.value) {
    const routes = props.routes.filter(route => international.has(route.to))
    const unique = new Map(routes.map(route => [route.to, route]))
    const selected = active.value === 1 ? [...unique.values()] : routes
    return selected.map(route => ({
      name: route.to, to: verticalRoutePath(route), photo: international.get(route.to)
    }))
  }
  const type = props.mode === 'destinations' ? 'bus' : props.mode
  return (type === 'flight' ? domestic : destinations).map(name => ({
    name, image: picture(name), to: '/arama?q=' + encodeURIComponent(name) + '&tur=' + type + '&type=' + type
  }))
})
</script>

<template>
  <section v-if="cards.length || (!mode && routes.length)">
    <SectionHeader :title="title" :subtitle="mode === 'hotel' ? 'Ege kıyılarından Kapadokya’ya, tatiliniz için bir bölge seçin.' : ''" />
    <VerticalTabsBar v-if="mode === 'islands'" :labels="islandTabs" :active="active" @select="active = $event" />
    <VerticalTabsBar v-if="mode === 'flight'" :labels="['Yurt İçi Şehirler', 'Ülkeler', 'Popüler Dış Hatlar']"
      :active="active" @select="active = $event" />
    <div v-if="mode" :key="active" class="rail" :class="mode" :style="{ '--route-width': (routeWidth ?? 294) + 'px' }">
      <NuxtLink v-for="card in cards" :key="card.to" :to="card.to" class="card" :class="{ bus: card.bus }">
        <img v-if="card.image" :src="card.image" alt="" loading="lazy">
        <BaseImage v-else :photo="card.photo" alt="" class="photo" />
        <div class="caption">
          <template v-if="card.bus">
            <div class="route">{{ card.bus.from }} <BaseIcon name="arrowRight" :size="18" /> {{ card.name }}</div>
            <div class="price"><b>{{ price.format(card.bus.price) }} TL</b>'den başlayan fiyatlarla</div>
          </template>
          <template v-else>{{ card.name }}</template>
        </div>
      </NuxtLink>
    </div>
    <ul v-else>
      <li v-for="r in routes" :key="r.productId">
        <NuxtLink :to="verticalRoutePath(r)">
          <strong>{{ r.label }}</strong>
          <span>{{ formatPrice(r.price) }}</span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.rail { display: flex; gap: 24px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
.card { position: relative; flex: 0 0 230px; height: 240px; overflow: hidden; border-radius: 10px; scroll-snap-align: start; }
.card.bus { flex-basis: min(var(--route-width), 100%); height: 253px; }
.card > img, .photo { width: 100%; height: 100%; object-fit: cover; }
.card::after { content: ''; position: absolute; inset: 0; background: linear-gradient(rgba(0,0,55,0), rgba(0,0,55,0.5) 75%, rgb(0,0,55)); }
.caption { position: absolute; z-index: 1; bottom: 24px; left: 24px; right: 12px; color: white; font-size: 20px; line-height: 28px; font-weight: 400; }
.route { display: flex; align-items: center; gap: 12px; font-weight: 600; line-height: 26px; }
.price { font-size: 16px; line-height: 24px; margin-top: 8px; }
.ferry { gap: 16px; }
.ferry .price, .hotel .caption { font-weight: 600; }
.islands .card { flex-basis: 188px; height: 242px; }
.islands .caption { font-weight: 500; line-height: 26px; }
.price b { font-weight: 600; }
ul { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
strong { display: block; font-size: 18px; font-weight: 500; margin-bottom: 4px; }
span { color: var(--c-text-soft); }
a:hover strong { color: var(--c-primary); text-decoration: underline; }
@media (max-width: 1023px) { ul { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 575px) { ul { grid-template-columns: 1fr; } }
</style>
