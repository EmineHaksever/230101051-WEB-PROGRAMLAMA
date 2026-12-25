<script setup lang="ts">
// SAYFA: Favoriler (CSR, turna.com düzeni). "Uçak" ve "Otel" sekmeleri. Favori id'leri store'da (Firestore
// favorites/{uid}); ürün bilgisi API'den tek tek alınır. Başka türde favori varsa kaybolmasın diye "Diğer" sekmesi eklenir.
import type { Product } from '~/types'

useSeoMeta({ title: 'Favoriler', robots: 'noindex' })
/** Kartta toplam fiyatı yazılan örnek konaklama süresi */
const NIGHTS = 13
type Tab = 'flight' | 'hotel' | 'other'
const favorites = useFavoritesStore()
const { toggleFavorite } = useCartActions()
const products = ref<Product[]>([])
const loading = ref(true)
const failure = ref('')
const tab = ref<Tab>('hotel')
async function load(): Promise<void> {
  loading.value = true
  failure.value = ''
  try {
    const results = await Promise.allSettled(favorites.ids.map((id) => apiFetch<Product>(`/products/${id}`)))
    products.value = results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []))
    if (favorites.ids.length && !products.value.length) failure.value = 'Favori ürünler yüklenemedi. API çalışıyor mu?'
  } catch (err) {
    failure.value = apiErrorMessage(err)
  } finally {
    loading.value = false
  }
}
onMounted(load)
const tabOf = (p: Product): Tab => (p.type === 'flight' || p.type === 'hotel' ? p.type : 'other')
// Kalpten çıkarılan ürün listeden de düşsün
const all = computed(() => products.value.filter((p) => favorites.isFavorite(p.id)))
const visible = computed(() => all.value.filter((p) => tabOf(p) === tab.value))
const tabs = computed(() => [
  { id: 'flight' as const, label: 'Uçak' },
  { id: 'hotel' as const, label: 'Otel' },
  ...(all.value.some((p) => tabOf(p) === 'other') ? [{ id: 'other' as const, label: 'Diğer' }] : [])
])
watch(tabs, (list) => { if (!list.some((t) => t.id === tab.value)) tab.value = 'hotel' })
</script>

<template>
  <div>
    <header class="acc__head fv__head">
      <h1>Favoriler</h1>
      <div class="acc__tabs" role="tablist" aria-label="Favori türü">
        <button v-for="t in tabs" :key="t.id" type="button" role="tab" :class="{ on: tab === t.id }" :aria-selected="tab === t.id" @click="tab = t.id">{{ t.label }}</button>
      </div>
    </header>
    <div class="acc__card">
      <EmptyState v-if="!loading && !failure && !visible.length && tab === 'flight'" icon="plane" title="Favori uçuşunuz yok" text="Uçuş sonuçlarında kalbe dokunarak buraya ekleyin." action-label="Uçak bileti ara" action-to="/ucak-bileti" />
      <EmptyState v-else-if="!loading && !failure && !visible.length" icon="heartOutline" title="Favori oteliniz yok" text="Beğendiğiniz otelleri kalbe dokunarak buraya ekleyin." action-label="Otellere göz at" action-to="/otel" />
      <div v-else-if="tab === 'hotel' && !loading && !failure" class="fv__grid">
        <FavoriteHotelCard v-for="p in visible" :key="p.id" :hotel="p" :nights="NIGHTS" @remove="toggleFavorite(p)" />
      </div>
      <ProductGrid v-else :products="visible" :loading="loading" :error="failure" :columns="2" @retry="load" />
    </div>
  </div>
</template>

<style scoped>
.fv__head .acc__tabs > .on { font-weight: 600; }
.fv__head .acc__tabs { margin-inline: -24px; }
.fv__head .acc__tabs > .on::after { height: 4px; }
@media (max-width: 575px) { .fv__head .acc__tabs { margin-inline: -16px; } }
.fv__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
@media (max-width: 767px) { .fv__grid { grid-template-columns: minmax(0, 1fr); } }
</style>
