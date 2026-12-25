<script setup lang="ts">
// ORGANİZMA: Rezervasyon adımlarının sağ sütunu (turna.com düzeni). Üstte uçuş kartı (tarih, saatler, süre,
// havalimanları, firma, sınıf, "Detayları göster"), altında "Ödeme Detayı" (biletler, ek hizmetler, hizmet bedeli, toplam).
// Uçuş dışı kalemler kısa kart olarak gösterilir. Veriler sepet/ödeme store'larından ve useCartProducts'tan gelir.
const cart = useCartStore()
const checkout = useCheckoutStore()
const { products } = useCartProducts()
const open = ref<Record<string, boolean>>({})

const dayFmt = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', weekday: 'long', timeZone: 'Europe/Istanbul' })
function day(date?: string): string {
  return date ? dayFmt.format(new Date(`${date}T12:00:00+03:00`)) : ''
}
// Otelde adet gece, araçta gün demektir; yalnızca kişi başı ürünlerde yolcu sayısı yazılır
const ticketLabel = computed(() => cart.items.every((i) => i.unit === 'kişi')
  ? `Biletler (${cart.items.reduce((n, i) => n + i.quantity, 0)} Yetişkin)`
  : `Ürünler (${cart.items.length})`)
</script>

<template>
  <aside class="ra">
    <article v-for="item in cart.items" :key="item.id" class="ra__card">
      <template v-if="item.type === 'flight' && products[item.productId]">
        <header class="ra__head">
          <span class="ra__chip"><BaseIcon name="takeoff" :size="16" />Gidiş</span>
          <span class="ra__date">{{ day(products[item.productId]?.date) }}</span>
        </header>
        <div class="ra__times">
          <div><strong>{{ products[item.productId]?.time }}</strong><span>{{ airportCode(products[item.productId]?.from) }}</span></div>
          <div class="ra__mid"><small>{{ products[item.productId]?.duration }}</small><span class="ra__line" /><small>Direkt</small></div>
          <div class="ra__r"><strong>{{ products[item.productId]?.arrivalTime }}</strong><span>{{ airportCode(products[item.productId]?.to) }}</span></div>
        </div>
        <p class="ra__route">{{ cityName(products[item.productId]?.from) }} <BaseIcon name="arrowRight" :size="14" /> {{ cityName(products[item.productId]?.to) }}</p>
        <dl class="ra__meta">
          <div><dt>Hava yolu</dt><dd>{{ companyName(item) }}</dd></div>
          <div><dt>Sınıf</dt><dd>Ekonomi · {{ item.variantName }}</dd></div>
          <div><dt>Yolcu</dt><dd>{{ item.quantity }} Yetişkin</dd></div>
        </dl>
        <button type="button" class="ra__more" :aria-expanded="!!open[item.id]" @click="open[item.id] = !open[item.id]">
          {{ open[item.id] ? 'Detayları gizle' : 'Detayları göster' }}<BaseIcon :name="open[item.id] ? 'chevronUp' : 'chevronDown'" :size="18" />
        </button>
        <ul v-if="open[item.id]" class="ra__feats">
          <li v-for="f in products[item.productId]?.variants.find((v) => v.id === item.variantId)?.features ?? []" :key="f"><BaseIcon name="check" :size="14" />{{ f }}</li>
        </ul>
      </template>
      <template v-else>
        <header class="ra__head"><span class="ra__chip"><BaseIcon :name="productTypeIcons[item.type]" :size="16" />{{ productTypeLabels[item.type] }}</span></header>
        <h3 class="ra__title">{{ item.title }}</h3>
        <p class="ra__sub">{{ item.subtitle }}</p>
        <p class="ra__sub">{{ item.variantName }} · {{ item.quantity }} {{ item.unit }}</p>
      </template>
    </article>

    <section class="ra__card ra__pay">
      <h3>Ödeme Detayı</h3>
      <SummaryRow :label="ticketLabel" :value="cart.subtotal" />
      <SummaryRow v-if="cart.discount" :label="`İndirim (${cart.couponCode})`" :value="cart.discount" tone="discount" />
      <SummaryRow v-if="checkout.extrasAmount" label="Ek hizmetler" :value="checkout.extrasAmount" />
      <SummaryRow label="Hizmet bedeli" :value="SERVICE_FEE" />
      <SummaryRow label="Toplam" :value="checkout.grandTotal" tone="total" />
    </section>
    <p class="ra__note"><BaseIcon name="shield" :size="16" />Demo ödeme: kart bilgisi istenmez, gerçek ücret alınmaz.</p>
  </aside>
</template>

<style scoped>
.ra { display: flex; flex-direction: column; gap: 16px; position: sticky; top: 96px; }
.ra__card { background: #fff; border: 1px solid var(--c-border); border-radius: 10px; padding: 20px; }
.ra__head { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; }
.ra__chip { display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 10px; border-radius: 6px; background: var(--c-purple-light); color: var(--c-purple); font-size: 13px; font-weight: 600; }
.ra__date { font-size: 14px; color: var(--c-text); font-weight: 500; }
.ra__times { display: flex; align-items: center; gap: 10px; }
.ra__times > div:not(.ra__mid) { display: flex; flex-direction: column; }
.ra__times strong { font-size: 18px; line-height: 26px; font-weight: 600; }
.ra__times span { font-size: 13px; color: var(--c-text-soft); }
.ra__r { text-align: right; }
.ra__mid { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 2px; }
.ra__mid small { font-size: 12px; color: var(--c-text-soft); }
.ra__line { width: 100%; height: 1px; background: var(--c-border-strong); }
.ra__route { display: flex; align-items: center; gap: 6px; font-size: 14px; color: var(--c-text); margin-top: 10px; }
.ra__meta { display: flex; flex-direction: column; gap: 6px; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--c-border); font-size: 13.5px; }
.ra__meta div { display: flex; justify-content: space-between; gap: 8px; }
.ra__meta dt { color: var(--c-text-soft); }
.ra__meta dd { margin: 0; color: var(--c-text); text-align: right; }
.ra__more { display: inline-flex; align-items: center; gap: 4px; margin-top: 12px; border: 0; background: none; padding: 0; color: var(--c-purple); font-weight: 600; font-size: 14px; }
.ra__feats { display: flex; flex-direction: column; gap: 6px; margin-top: 10px; font-size: 13.5px; }
.ra__feats li { display: flex; gap: 6px; align-items: center; }
.ra__feats .icon { color: var(--c-success); }
.ra__title { font-size: 16px; font-weight: 600; }
.ra__sub { font-size: 13.5px; color: var(--c-text-soft); margin-top: 4px; }
.ra__pay h3 { font-size: 18px; font-weight: 600; margin-bottom: 12px; }
.ra__note { display: flex; gap: 6px; align-items: center; font-size: 12.5px; color: var(--c-success); }
@media (max-width: 1023px) { .ra { position: static; } }
</style>
