<script setup lang="ts">
// SAYFA: Özel Kampanyalar (CSR, turna.com'daki /hesabim/promosyonlar düzeni). Herkese açık /kampanyalar sayfasıyla
// aynı API verisini kullanır; tür seçimi orada olduğu gibi ?tur= sorgusunda durur. "Detaylar" /kampanyalar/[slug] açar.
import type { Campaign, ProductType } from '~/types'

useSeoMeta({ title: 'Özel Kampanyalar', robots: 'noindex' })
const route = useRoute()
const cart = useCartStore()
const toast = useToast()
const filters: Array<{ value: ProductType | 'all'; label: string }> = [
  { value: 'all', label: 'Tümü' },
  { value: 'flight', label: 'Uçak' },
  { value: 'bus', label: 'Otobüs' },
  { value: 'ferry', label: 'Feribot' },
  { value: 'hotel', label: 'Otel' },
  { value: 'car', label: 'Araç' }
]
const active = computed(() => filters.find((f) => f.value === route.query.tur)?.value ?? 'all')
const { data, pending, error, refresh } = await useApiData<Campaign[]>('campaigns', '/campaigns')
// Kartlar filtre sırasıyla dizilir; her üründe geçen kampanyalar sonda ve her filtrede görünür
const rank = (c: Campaign): number => (c.type === 'all' ? filters.length : filters.findIndex((f) => f.value === c.type))
const list = computed(() => (data.value ?? [])
  .filter((c) => active.value === 'all' || c.type === active.value || c.type === 'all')
  .sort((a, b) => rank(a) - rank(b)))
const amountOf = (c: Campaign): string => (/\d/.test(c.discountText) ? `${c.discountText} İndirim` : `${c.discountText} Fırsatı`)
const shortDay = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Europe/Istanbul' })
const untilOf = (c: Campaign): string => `${shortDay.format(new Date(`${c.validUntil}T12:00:00+03:00`))} 23:59`

// Uygula: kod varsa ve sepet doluysa sepete işlenir; sepet boşsa kod kopyalanıp ilgili ürün aramasına gidilir
const busy = ref('')
async function apply(c: Campaign): Promise<void> {
  const landing = c.type === 'all' ? '/' : productLandingPaths[c.type]
  if (!c.code) {
    toast.info('Bu kampanyada kod gerekmez, uygun ürünlere yönlendirildiniz.')
    await navigateTo(c.categorySlug ? `/kategori/${c.categorySlug}` : landing)
    return
  }
  if (cart.isEmpty) {
    try {
      await navigator.clipboard.writeText(c.code)
      toast.success(`${c.code} kodu kopyalandı. Ürün seçince sepette kullanabilirsiniz.`)
    } catch {
      toast.info(`Kodunuz: ${c.code}. Ürün seçince sepette kullanabilirsiniz.`)
    }
    await navigateTo(landing)
    return
  }
  busy.value = c.slug
  try {
    const reason = await cart.applyCoupon(c.code)
    if (reason) toast.warning(reason)
    else toast.success(`${c.code} kodu sepetinize uygulandı.`)
  } finally {
    busy.value = ''
  }
}
</script>

<template>
  <div>
    <h1 class="pm__title">Özel Kampanyalar</h1>
    <nav class="pm__filters" aria-label="Kampanya türü">
      <NuxtLink v-for="f in filters" :key="f.value" :to="{ path: route.path, query: f.value === 'all' ? {} : { tur: f.value } }"
        :class="{ on: active === f.value }" :aria-current="active === f.value ? 'page' : undefined">{{ f.label }}</NuxtLink>
    </nav>
    <ErrorState v-if="error" :message="apiErrorMessage(error)" @retry="refresh()" />
    <div v-else-if="pending && !data" class="pm__grid"><BaseSkeleton v-for="i in 6" :key="i" height="190px" radius="10px" /></div>
    <EmptyState v-else-if="!list.length" icon="ticket" title="Kampanya bulunamadı" text="Diğer türlere göz atabilirsiniz." />
    <div v-else class="pm__grid">
      <PromoTicketCard v-for="c in list" :key="c.slug" :icon="c.type === 'all' ? 'tag' : productTypeIcons[c.type]" :amount="amountOf(c)" :text="c.title"
        :until="untilOf(c)" :to="`/kampanyalar/${c.slug}`" :busy="busy === c.slug" @apply="apply(c)" />
    </div>
  </div>
</template>

<style scoped>
.pm__title { font-size: 20px; line-height: 28px; font-weight: 600; }
.pm__filters { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0 16px; }
.pm__filters a { display: grid; place-items: center; min-width: 56px; height: 36px; padding: 0 15px; border: 1px solid var(--c-border); border-radius: 8px; background: #fff; font-size: 14px; font-weight: 500; }
.pm__filters a:hover { border-color: rgba(1, 0, 127, 0.3); }
.pm__filters .on { border-color: var(--c-primary); background: #f2f2f9; color: var(--c-primary); }
.pm__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
@media (max-width: 767px) { .pm__grid { grid-template-columns: minmax(0, 1fr); } .pm__filters a { height: 40px; } }
</style>
