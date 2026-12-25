<script setup lang="ts">
// ORGANİZMA: "Popüler Lokasyonlar". turna.com'daki şehirler ve sırası: İstanbul, Ankara, İzmir, Antalya, Erzurum, Nevşehir.
// Her biri için uçak, otobüs, otel ve araç aramasına kısayol. Yatay karusel: tek geniş kart (911x240 görsel),
// kartlar arası 24px; Turna'da nokta ya da ok yok, kaydırarak geçilir.
import type { City, ProductType } from '~/types'

const props = defineProps<{ cities?: City[]; title?: string }>()
const kinds: Array<[string, ProductType]> = [['Uçak', 'flight'], ['Otobüs', 'bus'], ['Otel', 'hotel'], ['Araç', 'car']]
const turnaCities: Array<[string, string]> = [['istanbul', 'İstanbul'], ['ankara', 'Ankara'], ['izmir', 'İzmir'], ['antalya', 'Antalya'], ['erzurum', 'Erzurum'], ['nevsehir', 'Nevşehir']]
// Nevşehir oteller sayfasında Kapadokya olarak durur
const hotelSlug: Record<string, string> = { nevsehir: 'kapadokya' }
const items = computed(() =>
  turnaCities.map(([slug, name]) => {
    const hotelCity = props.cities?.find((c) => c.slug === (hotelSlug[slug] ?? slug))
    return {
      city: name,
      image: `/images/turna/popular/${slug}.png`,
      links: kinds.map(([label, type]) => ({
        label,
        to: type === 'hotel' && hotelCity ? '/otel/' + hotelCity.slug : { path: '/arama', query: { q: name, type } }
      }))
    }
  })
)
</script>

<template>
  <section>
    <SectionHeader :title="title ?? 'Popüler Lokasyonlar'" subtitle="Seyahatleriniz için en popüler lokasyonlar" />
    <div class="pl">
      <LocationCard v-for="i in items" :key="i.city" :city="i.city" :photo="0" :image="i.image" :links="i.links" />
    </div>
  </section>
</template>

<style scoped>
.pl { display: flex; gap: 24px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
.pl::-webkit-scrollbar { display: none; }
.pl > * { flex: 0 0 min(913px, 100%); min-width: 0; scroll-snap-align: start; }
/* turna.com 1024px ve üstünde karusel yerine 3 sütunlu ızgara (400x298 kartlar, 24px ara) */
@media (min-width: 1024px) {
  .pl { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; overflow: visible; }
}
@media (max-width: 767px) {
  .pl { gap: 12px; scroll-padding-inline: 16px; margin-inline: -16px; padding-inline: 16px; }
  .pl > * { flex: 0 0 72%; }
}
</style>
