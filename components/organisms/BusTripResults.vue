<script setup lang="ts">
// ORGANİZMA: Otobüs rota sayfasının sefer listesi: solda ortak filtre sütunu (firma, kalkış saati, varış), sağda kartlar.
// Filtreler adres çubuğunda tutulur (useQueryFilters).
import type { Product } from '~/types'

const props = withDefaults(defineProps<{ trips: Product[]; loading?: boolean; error?: string }>(), { loading: false, error: '' })
defineEmits<{ retry: [] }>()
const { get, list, set, toggle, clear } = useQueryFilters()
const companies = computed(() => countOptions(props.trips.map(companyName)))
const arrivals = computed(() => countOptions(props.trips.map((p) => p.to ?? '')))
const time = computed(() => parseClockRange(get('saat')))
const activeCount = computed(() => list('firma').length + list('varis').length + (isFullDay(time.value) ? 0 : 1))
const visible = computed(() => props.trips.filter((p) => {
  const start = p.time ? clockToMinutes(p.time) : -1
  return (!list('firma').length || list('firma').includes(companyName(p))) &&
    (!list('varis').length || list('varis').includes(p.to ?? '')) &&
    (isFullDay(time.value) || (start >= time.value.from && start <= time.value.to))
}))
const clearAll = (): Promise<void> => clear(['firma', 'varis', 'saat'])
</script>

<template>
  <div class="bt" :class="{ 'bt--full': !trips.length }">
    <FilterSidebar v-if="trips.length" :total="visible.length" :active-count="activeCount" @clear="clearAll">
      <FilterSection title="Otobüs Firmaları">
        <FilterOptions :options="companies" :selected="list('firma')" @toggle="toggle('firma', $event)" />
      </FilterSection>
      <FilterSection title="Saat Aralığı">
        <TimeRangeFilter label="Kalkış Saati" :from="time.from" :to="time.to" @change="set({ saat: formatClockRange($event) })" />
      </FilterSection>
      <FilterSection v-if="arrivals.length > 1" title="Varış Şehri">
        <FilterOptions :options="arrivals" :selected="list('varis')" @toggle="toggle('varis', $event)" />
      </FilterSection>
    </FilterSidebar>
    <ProductGrid
      :products="visible" :loading="loading" :error="error"
      :empty-title="trips.length ? 'Filtrelere uyan sefer yok' : 'Sefer bulunamadı'"
      :empty-text="trips.length ? 'Filtreleri değiştirerek tekrar deneyin.' : 'Başka bir kalkış şehri seçebilirsiniz.'"
      @retry="$emit('retry')"
    >
      <template #empty><BaseButton v-if="activeCount" variant="secondary" @click="clearAll">Filtreleri temizle</BaseButton></template>
    </ProductGrid>
  </div>
</template>

<style scoped>
.bt { display: grid; grid-template-columns: 280px minmax(0, 1fr); gap: 24px; align-items: start; }
.bt--full { grid-template-columns: minmax(0, 1fr); }
/* Sol şerit ve filtre sütunu yer kapladığı için dar masaüstünde 2 sütun */
@media (min-width: 992px) and (max-width: 1199px) { .bt:not(.bt--full) :deep(.pg-grid) { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 991px) { .bt { grid-template-columns: minmax(0, 1fr); gap: 16px; } }
</style>
