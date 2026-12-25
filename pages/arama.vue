<script setup lang="ts">
// SAYFA: Arama sonuçları (SSR). ?q= arama metni, ?type= ürün türü; filtre ve sıralama liste sayfasıyla aynıdır.
import type { ProductType, SearchSuggestion } from '~/types'

definePageMeta({ sideRail: true })

const route = useRoute()
const q = computed(() => (typeof route.query.q === 'string' ? route.query.q.trim() : ''))
const typeParam = computed<ProductType | undefined>(() => {
  const t = route.query.type
  return t === 'flight' || t === 'hotel' || t === 'bus' || t === 'car' || t === 'ferry' ? t : undefined
})
const { apiQuery } = useListingQuery()
const query = computed(() => ({ ...apiQuery.value, q: q.value, type: typeParam.value }))
const enabled = computed(() => q.value.length >= 2)
const { data, pending, error, refresh } = await useSearchResults(() => (enabled.value ? query.value : { q: '__bos__' }))

// Sayfadaki arama kutusu: yazdıkça öneri (300 ms gecikmeli)
const text = ref(q.value)
watch(q, (v) => { text.value = v })
const debounced = useDebounce(text, 300)
const suggestions = ref<SearchSuggestion[]>([])
watch(debounced, async (v) => {
  suggestions.value = v.trim().length >= 2 && v.trim() !== q.value ? await apiFetch<SearchSuggestion[]>('/suggestions', { q: v.trim() }).catch(() => []) : []
})
async function search(value: string): Promise<void> {
  if (value.length >= 2) await navigateTo({ path: '/arama', query: { q: value, ...(typeParam.value ? { type: typeParam.value } : {}) } })
}
async function pick(s: SearchSuggestion): Promise<void> {
  await navigateTo(s.to)
}
function setType(t: ProductType | undefined): void {
  void navigateTo({ path: '/arama', query: { q: q.value, ...(t ? { type: t } : {}) } })
}
const types: ProductType[] = ['flight', 'hotel', 'bus', 'car', 'ferry']
useSeoPage({
  title: () => (q.value ? `"${q.value}" için arama sonuçları` : 'Arama'),
  description: () => `${q.value || 'Seyahat'} için uçuş, otel, otobüs, araç ve feribot seçenekleri.`
})
useSeoMeta({ robots: 'noindex, follow' })
</script>

<template>
  <div class="container section">
    <BreadcrumbTrail :items="[{ label: 'Arama', to: '/arama' }]" />
    <div class="srch-box"><SearchBar v-model="text" :suggestions="suggestions" @search="search" @pick="pick" /></div>
    <template v-if="enabled">
      <h1 class="srch-title">"{{ q }}" için sonuçlar</h1>
      <div class="srch-types" role="group" aria-label="Ürün türü">
        <button type="button" :class="{ on: !typeParam }" @click="setType(undefined)">Tümü</button>
        <button v-for="t in types" :key="t" type="button" :class="{ on: typeParam === t }" @click="setType(t)"><BaseIcon :name="productTypeIcons[t]" :size="18" />{{ productTypeLabels[t] }}</button>
      </div>
      <ProductListing :result="data" :pending="pending" :error="error ? apiErrorMessage(error) : ''" @retry="refresh()" />
    </template>
    <EmptyState v-else icon="search" title="Ne aramak istersiniz?" text="Şehir, otel, havayolu ya da rota yazın. En az 2 karakter girin." />
  </div>
</template>

<style scoped>
.srch-box { max-width: 720px; margin: 16px 0 20px; }
.srch-title { font-size: 26px; margin-bottom: 12px; }
.srch-types { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 22px; }
.srch-types button { display: inline-flex; align-items: center; gap: 6px; height: 38px; padding: 0 14px; border-radius: 999px; border: 1px solid var(--c-border); background: #fff; font-weight: 600; font-size: 14px; }
.srch-types .on { background: var(--c-primary); border-color: var(--c-primary); color: #fff; }
</style>
