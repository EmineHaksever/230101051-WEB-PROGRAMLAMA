<script setup lang="ts">
// MOLEKÜL: Son dakika fırsatı kartı (turna.com düzeni). Uçak/otobüs/feribotta firma kutusu, kalkış-varış saatleri, süre etiketi ve kodlar,
// otel ve araçta ad ve konum; altta güzergâh, tarih, fiyat ve "Bilet Ara" düğmesi.
import type { Product } from '~/types'

const props = defineProps<{ product: Product }>()
const isTrip = computed(() => isTripType(props.product.type))
const code = (s?: string): string => airportCode(s) || (s ?? '').slice(0, 3).toLocaleUpperCase('tr-TR')
const brand = computed(() => companyName(props.product))
const button = computed(() => (props.product.type === 'hotel' ? 'Oteli İncele' : props.product.type === 'car' ? 'Aracı İncele' : 'Bilet Ara'))
</script>

<template>
  <NuxtLink :to="`/urun/${product.id}`" class="lm">
    <div class="lm__top">
      <span class="lm__brand" :title="brand"><BaseBrandLogo :slug="product.brandSlug">{{ brand.slice(0, 2).toLocaleUpperCase('tr-TR') }}</BaseBrandLogo></span>
      <div v-if="isTrip" class="lm__times">
        <div class="lm__row">
          <strong>{{ product.time }}</strong>
          <span class="lm__line" aria-hidden="true" />
          <span class="lm__dur">{{ formatDuration(product.duration) }}</span>
          <span class="lm__line" aria-hidden="true" />
          <strong>{{ product.arrivalTime }}</strong>
        </div>
        <div class="lm__codes">
          <span>{{ code(product.from) }}</span>
          <span class="lm__stop" aria-hidden="true" />
          <span>{{ code(product.to) }}</span>
        </div>
      </div>
      <div v-else class="lm__name"><strong>{{ product.title }}</strong><small>{{ product.subtitle }}</small></div>
    </div>
    <div class="lm__mid">
      <span>{{ isTrip ? `${cityName(product.from)} - ${cityName(product.to)}` : product.city }}</span>
      <span v-if="product.date" class="lm__date">{{ formatShortDate(product.date) }}</span>
    </div>
    <div class="lm__bot">
      <strong class="lm__price">{{ formatPrice(product.price) }}</strong>
      <span class="lm__btn">{{ button }}</span>
    </div>
  </NuxtLink>
</template>

<style scoped>
/* turna.com: 1px #d0d0dc çerçeve, 10px köşe, 24px iç boşluk; saatler 18px kalın, fiyat 20px, 36px lacivert düğme */
.lm { display: flex; flex-direction: column; gap: 16px; padding: 24px; border: 1px solid var(--c-border-strong); border-radius: 10px; background: #fff; transition: box-shadow 0.15s; height: 100%; }
.lm:hover { box-shadow: var(--shadow); }
.lm__top { display: flex; align-items: center; gap: 16px; min-height: 52px; }
.lm__brand { width: 38px; height: 48px; border-radius: 4px; border: 1px solid #f2f2f9; background: #fff; color: var(--c-primary); font-size: 13px; font-weight: 700; display: grid; place-items: center; flex-shrink: 0; }
.lm__times { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.lm__row { display: flex; align-items: center; gap: 8px; }
.lm__row strong { font-size: 18px; line-height: 28px; font-weight: 600; color: var(--c-text); }
.lm__line { flex: 1; height: 1px; background: var(--c-border); }
.lm__dur { background: var(--c-chip); border-radius: 4px; padding: 0 8px; font-size: 12px; line-height: 26px; font-weight: 500; color: var(--c-text-soft); white-space: nowrap; }
.lm__codes { display: grid; grid-template-columns: repeat(3, 1fr); font-size: 14px; line-height: 20px; color: var(--c-text-soft); }
.lm__codes span:last-child { text-align: right; }
.lm__name { display: flex; flex-direction: column; min-width: 0; }
.lm__name strong { font-size: 18px; line-height: 28px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lm__name small { font-size: 14px; color: var(--c-text-soft); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lm__mid { display: flex; align-items: center; font-size: 14px; line-height: 20px; color: var(--c-text); }
.lm__date { display: inline-flex; align-items: center; }
.lm__date::before { content: ''; width: 1px; height: 14px; background: var(--c-border-strong); margin: 0 8px; }
.lm__bot { margin-top: auto; display: flex; justify-content: space-between; align-items: center; padding-top: 16px; border-top: 1px solid var(--c-border); }
.lm__price { font-size: 20px; line-height: 28px; font-weight: 600; color: var(--c-text); }
.lm__btn { display: inline-flex; align-items: center; height: 36px; padding: 0 16px; border-radius: 10px; background: var(--c-primary); color: #fff; font-size: 14px; font-weight: 500; }
</style>
