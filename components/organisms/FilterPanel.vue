<script setup lang="ts">
// ORGANİZMA: Sunucuda süzülen listelerin filtre grupları (firma, şehir, fiyat, puan). Durum adres çubuğundadır (useListingQuery).
import type { ProductFacets } from '~/types'

withDefaults(defineProps<{ facets?: ProductFacets | null; hide?: Array<'brand' | 'city'> }>(), { facets: null, hide: () => [] })
const { filters, update } = useListingQuery()
function toggle(key: 'brand' | 'city', value: string): void {
  const list = filters.value[key]
  update({ [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] })
}
const ratings = [...[4.5, 4, 3.5].map((r) => ({ value: String(r), label: `${r} ve üzeri` })), { value: 'all', label: 'Tümü' }]
</script>

<template>
  <div>
    <template v-if="facets">
      <FilterSection v-if="facets.brands.length && !hide.includes('brand')" title="Firma">
        <FilterOptions :options="facets.brands" :selected="filters.brand" :limit="6" @toggle="toggle('brand', $event)" />
      </FilterSection>
      <FilterSection v-if="facets.cities.length && !hide.includes('city')" title="Şehir / bölge">
        <FilterOptions :options="facets.cities" :selected="filters.city" :limit="6" @toggle="toggle('city', $event)" />
      </FilterSection>
      <FilterSection title="Fiyat aralığı (TL)">
        <PriceRangeFilter :min="filters.minPrice" :max="filters.maxPrice" :bounds-min="facets.priceMin" :bounds-max="facets.priceMax" @apply="update({ minPrice: $event.min, maxPrice: $event.max })" />
      </FilterSection>
    </template>
    <div v-else class="fp__sk"><BaseSkeleton v-for="i in 6" :key="i" height="18px" /></div>
    <FilterSection title="Puan">
      <FilterOptions type="radio" name="min-rating" :options="ratings" :selected="[String(filters.minRating ?? 'all')]" @toggle="update({ minRating: $event === 'all' ? undefined : Number($event) })" />
    </FilterSection>
  </div>
</template>

<style scoped>
.fp__sk { display: flex; flex-direction: column; gap: 12px; padding-bottom: 16px; }
</style>
