<script setup lang="ts">
// MOLEKÜL: Uçuş sonuç kartı (turna.com düzeni). Bilet biçimi: solda firma, kalkış-varış saatleri ve kodları, ortada
// süre etiketi ve aktarma bilgisi, altta bagaj hakkı; kesik çizginin sağında fiyat ve "Seç" düğmesi.
// İsteğe bağlı sol üst köşe etiketi ("En Ucuz", "En Hızlı"). Yalnızca prop/emit.
import type { Product } from '~/types'

const props = withDefaults(defineProps<{ flight: Product; badge?: string; favorite?: boolean }>(), { badge: '', favorite: false })
const emit = defineEmits<{ select: []; toggleFavorite: [] }>()
const airline = computed(() => companyName(props.flight))
const direct = computed(() => /direkt/i.test(props.flight.subtitle))
const baggage = computed(() => props.flight.variants[0]?.features.find((f) => /kg/.test(f) && !/kabin/i.test(f)) ?? '8 kg kabin')
const duration = computed(() => formatDuration(props.flight.duration))
const nextDay = computed(() => !!props.flight.time && !!props.flight.arrivalTime && props.flight.arrivalTime < props.flight.time)
</script>

<template>
  <article class="fc">
    <div class="fc__main">
      <span v-if="badge" class="fc__badge">{{ badge }}</span>
      <div class="fc__body">
        <div class="fc__top">
          <span class="fc__airline"><span class="fc__logo"><BaseBrandLogo :slug="flight.brandSlug">{{ airline.slice(0, 2).toLocaleUpperCase('tr-TR') }}</BaseBrandLogo></span>{{ airline }}</span>
          <button type="button" class="fc__fav" :class="{ on: favorite }" :aria-label="favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'" :aria-pressed="favorite" @click="emit('toggleFavorite')"><BaseIcon :name="favorite ? 'heart' : 'heartOutline'" :size="22" /></button>
        </div>
        <div class="fc__times">
          <div class="fc__pt"><strong>{{ flight.time }}</strong><span>{{ airportCode(flight.from) }}</span></div>
          <span class="fc__line" />
          <div class="fc__mid"><span class="fc__dur">{{ duration }}</span><small>{{ direct ? 'Direkt uçuş' : '1 aktarma' }}</small></div>
          <span class="fc__line" />
          <div class="fc__pt fc__pt--r"><strong>{{ flight.arrivalTime }}<sup v-if="nextDay">+1</sup></strong><span>{{ airportCode(flight.to) }}</span></div>
        </div>
      </div>
      <div class="fc__foot"><span class="fc__bag"><span><BaseIcon name="order" :size="16" /></span>{{ baggage }}</span></div>
    </div>
    <div class="fc__price">
      <div><strong>{{ formatPrice(flight.price) }}</strong><small v-if="flight.oldPrice" class="fc__old">{{ formatPrice(flight.oldPrice) }}</small></div>
      <button type="button" class="fc__btn" @click="emit('select')">Seç</button>
    </div>
  </article>
</template>

<style scoped>
/* turna.com: 180px yükseklik; sol 429px / sağ 221px, aralarında kesik çizgi; saatler 18px/600, fiyat 23px/600; "Seç" 40px */
.fc { display: grid; grid-template-columns: minmax(0, 1fr) 221px; filter: drop-shadow(0 4px 6px rgba(20, 20, 20, 0.04)); }
.fc__main { position: relative; background: #fff; border-radius: 10px; display: flex; flex-direction: column; min-width: 0; }
.fc__badge { position: absolute; left: 0; top: 0; height: 22px; padding: 0 8px; border-radius: 10px 0 8px 0; background: #47adaa; color: #fff; font-size: 12px; font-weight: 500; line-height: 22px; }
.fc__body { padding: 32px 16px 16px; display: flex; flex-direction: column; gap: 10px; flex: 1; }
.fc__top { display: flex; justify-content: space-between; align-items: center; }
.fc__airline { display: inline-flex; align-items: center; gap: 10px; font-size: 14px; color: var(--c-text-soft); }
.fc__logo { width: 26px; height: 26px; border-radius: 4px; display: grid; place-items: center; font-size: 10px; font-weight: 700; color: var(--c-primary); }
.fc__fav { border: 0; background: none; padding: 0; color: #8a8d93; display: grid; margin-top: -22px; }
.fc__fav.on { color: var(--c-danger); }
.fc__times { display: flex; align-items: center; gap: 8px; }
.fc__pt { display: flex; flex-direction: column; }
.fc__pt strong { font-size: 18px; line-height: 28px; font-weight: 600; color: var(--c-text); }
.fc__pt sup { font-size: 12px; font-weight: 400; color: var(--c-text-soft); margin-left: 2px; }
.fc__pt span { font-size: 14px; line-height: 20px; color: var(--c-text-soft); }
.fc__pt--r { text-align: right; }
.fc__line { flex: 1; height: 1px; background: #e9e9ea; margin-top: -6px; }
.fc__mid { display: flex; flex-direction: column; align-items: center; gap: 4px; }
.fc__dur { background: var(--c-chip); border-radius: 4px; padding: 0 8px; font-size: 12px; line-height: 26px; font-weight: 500; color: var(--c-text-soft); white-space: nowrap; }
.fc__mid small { font-size: 12px; color: var(--c-text-soft); white-space: nowrap; }
.fc__foot { border-top: 1px solid #f2f2f9; padding: 12px 16px; }
.fc__bag { display: inline-flex; align-items: center; gap: 8px; font-size: 14px; color: var(--c-text); }
.fc__bag > span { width: 24px; height: 24px; border-radius: 8px; background: var(--c-chip); display: grid; place-items: center; color: var(--c-text-soft); }
.fc__price { position: relative; background: #fff; border-radius: 10px; padding: 16px; display: flex; flex-direction: column; justify-content: space-between; align-items: stretch; text-align: center; border-left: 1px dashed var(--c-border); }
.fc__price > div { flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; }
.fc__price strong { font-size: 23px; line-height: 30px; font-weight: 600; color: var(--c-text); }
.fc__old { font-size: 13px; color: var(--c-text-muted); text-decoration: line-through; }
.fc__btn { height: 40px; border: 0; border-radius: 8px; background: var(--c-primary); color: #fff; font-size: 16px; font-weight: 500; box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05); }
.fc__btn:hover { background: var(--c-primary-dark); }
@media (max-width: 575px) {
  .fc { grid-template-columns: 1fr; }
  .fc__price { border-left: 0; border-top: 1px dashed var(--c-border); flex-direction: row; align-items: center; }
  .fc__btn { padding: 0 32px; }
}
</style>
