<script setup lang="ts">
// SAYFA: Uçuş sonuçları (SSR, dinamik ve iç içe rota). turna.com'daki adres yapısı:
// /ucak-bileti/tek-yon/{nereden}-{nereye}/{YYYY-AA-GG}?adult=1  ör. /ucak-bileti/tek-yon/istanbul-tum-havalimanlari-izmir-adnan-menderes/2027-01-07
// Uçuşlar Express API'den (GET /api/products?type=flight) çekilir ve güzergâha göre süzülür; filtre/sıralama FlightResults'ta.
import type { Campaign, Paginated, Product } from '~/types'

definePageMeta({ sideRail: true })
const route = useRoute()
const rota = computed(() => String(route.params.rota ?? ''))
const tarih = computed(() => String(route.params.tarih ?? ''))
const places = computed(() => parseFlightRoute(rota.value))
if (!places.value || !/^\d{4}-\d{2}-\d{2}$/.test(tarih.value)) {
  throw createError({ statusCode: 404, statusMessage: 'Uçuş araması bulunamadı', fatal: true })
}
const adults = computed(() => Math.min(9, Math.max(1, Number(route.query.adult) || 1)))

const { data, pending, error, refresh } = await useApiData<Paginated<Product>>('flights-all', '/products', { type: 'flight', limit: 50 })
const { data: campaigns } = await useApiData<Campaign[]>('campaigns', '/campaigns')
const flights = computed(() => {
  const p = places.value
  if (!p) return []
  return (data.value?.items ?? []).filter((f) => flightMatchesPlace(f.from, p.from) && flightMatchesPlace(f.to, p.to))
})

useSeoPage({
  title: `${places.value?.from.city ?? ''} - ${places.value?.to.city ?? ''} uçak bileti`,
  description: `${places.value?.from.city} ile ${places.value?.to.city} arasındaki uçuşları karşılaştırın, paketinizi seçin. Ders projesi.`
})
</script>

<template>
  <div>
    <div v-if="error" class="container section"><ErrorState :message="apiErrorMessage(error)" @retry="refresh()" /></div>
    <div v-else-if="pending && !data" class="container fl__skel"><BaseSkeleton v-for="i in 4" :key="i" height="180px" radius="10px" /></div>
    <FlightResults v-else-if="places" :from="places.from" :to="places.to" :date="tarih" :adults="adults" :flights="flights" :campaigns="campaigns ?? []" />
  </div>
</template>

<style scoped>
.fl__skel { display: flex; flex-direction: column; gap: 16px; padding-top: 32px; max-width: 700px; }
</style>
