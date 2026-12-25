<script setup lang="ts">
// ORGANİZMA: Filtreli, sıralı, sayfalı ürün listesi (kategori, arama ve marka sayfaları ortak kullanır).
// Veriyi sayfa çeker ve prop olarak verir; filtre/sıralama/sayfa değişikliği adres çubuğuna yazılır, sayfa yeniden çeker.
import type { Paginated, Product, SortOption } from '~/types'

const props = withDefaults(defineProps<{ result: Paginated<Product> | null | undefined; pending: boolean; error?: string; hide?: Array<'brand' | 'city'> }>(), { error: '', hide: () => [] })
const emit = defineEmits<{ retry: [] }>()
const { filters, activeCount, update, clear } = useListingQuery()
const catalog = useCatalogStore()
const sort = computed({ get: () => filters.value.sort, set: (v: SortOption) => update({ sort: v }) })
const total = computed(() => props.result?.pagination.total ?? 0)

const chips = computed(() => {
  const list: Array<{ key: string; label: string; remove: () => void }> = []
  for (const b of filters.value.brand) list.push({ key: `b-${b}`, label: catalog.brandBySlug(b)?.name ?? b, remove: () => update({ brand: filters.value.brand.filter((x) => x !== b) }) })
  for (const c of filters.value.city) list.push({ key: `c-${c}`, label: props.result?.facets?.cities.find((f) => f.value === c)?.label ?? c, remove: () => update({ city: filters.value.city.filter((x) => x !== c) }) })
  if (filters.value.minPrice !== undefined || filters.value.maxPrice !== undefined) list.push({ key: 'price', label: `${filters.value.minPrice ?? 0} – ${filters.value.maxPrice ?? '∞'} TL`, remove: () => update({ minPrice: undefined, maxPrice: undefined }) })
  if (filters.value.minRating) list.push({ key: 'rating', label: `${filters.value.minRating}+ puan`, remove: () => update({ minRating: undefined }) })
  return list
})
function goPage(p: number): void {
  update({ page: p })
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <div class="pl">
    <FilterSidebar class="pl__side" :total="total" :active-count="activeCount" @clear="clear"><FilterPanel :facets="result?.facets" :hide="hide" /></FilterSidebar>
    <div class="pl__main">
      <div class="pl__bar">
        <p class="pl__count"><strong>{{ total }}</strong> sonuç</p>
        <SortSelect v-model="sort" />
      </div>
      <div v-if="chips.length" class="pl__chips">
        <BaseTag v-for="c in chips" :key="c.key" active removable @remove="c.remove()">{{ c.label }}</BaseTag>
        <button type="button" class="pl__clear" @click="clear">Tümünü temizle</button>
      </div>
      <ProductGrid :products="result?.items ?? []" :loading="pending && !result" :error="error" :class="{ 'pl--refresh': pending && result }" @retry="emit('retry')">
        <template #empty><BaseButton v-if="activeCount" variant="secondary" @click="clear">Filtreleri temizle</BaseButton></template>
      </ProductGrid>
      <AppPagination v-if="result" :page="result.pagination.page" :total-pages="result.pagination.totalPages" @change="goPage" />
    </div>
  </div>
</template>

<style scoped>
.pl { display: grid; grid-template-columns: 280px minmax(0, 1fr); gap: 24px; align-items: start; }
.pl__side { position: sticky; top: calc(var(--header-h) + 16px); max-height: calc(100vh - var(--header-h) - 32px); overflow-y: auto; scrollbar-width: thin; }
.pl__main { min-width: 0; }
.pl__bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
.pl__count { color: var(--c-text-soft); }
.pl__count strong { color: var(--c-text); }
.pl__chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; align-items: center; }
.pl__clear { border: 0; background: none; color: var(--c-purple); font-weight: 600; font-size: 13px; }
.pl--refresh { opacity: 0.55; transition: opacity 0.2s; }
/* Sol şerit ve filtre sütunu yer kapladığı için dar masaüstünde 2 sütun */
@media (min-width: 992px) and (max-width: 1199px) { .pl :deep(.pg-grid) { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 991px) {
  .pl { grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .pl__side { position: static; max-height: none; overflow: visible; }
}
@media (max-width: 575px) { .pl__bar :deep(select) { min-width: 140px; } .pl__bar :deep(.sort label) { display: none; } }
</style>
