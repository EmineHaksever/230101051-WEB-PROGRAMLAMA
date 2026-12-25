<script setup lang="ts">
// ORGANİZMA: "Son Dakika Fırsatları". Ürün türü sekmeleri ve en yakın tarihli seçeneklerin kartları.
import type { Product, ProductType } from '~/types'

const props = defineProps<{ products: Product[] }>()
const tabs: Array<[ProductType, string]> = [['flight', 'Uçak'], ['hotel', 'Otel'], ['bus', 'Otobüs'], ['ferry', 'Feribot'], ['car', 'Araç']]
const active = ref<ProductType>('flight')
const list = computed(() => props.products.filter((p) => p.type === active.value).slice(0, 6))
</script>

<template>
  <section>
    <SectionHeader title="Son Dakika Fırsatları" />
    <div class="ld__tabs" role="tablist" aria-label="Fırsat türü">
      <button v-for="[t, l] in tabs" :key="t" type="button" role="tab" :aria-selected="active === t" :class="{ on: active === t }" @click="active = t">{{ l }}</button>
    </div>
    <div class="ld__track">
      <LastMinuteCard v-for="p in list" :key="p.id" :product="p" />
    </div>
  </section>
</template>

<style scoped>
.ld__tabs { display: flex; gap: 8px; margin-bottom: 32px; overflow-x: auto; scrollbar-width: none; }
.ld__tabs::-webkit-scrollbar { display: none; }
.ld__tabs button { height: 36px; padding: 0 12px; border: 1px solid transparent; border-radius: 10px; background: transparent; font-size: 16px; color: var(--c-text); white-space: nowrap; }
.ld__tabs button:hover { background: var(--c-bg-soft); }
.ld__tabs button.on { border-color: var(--c-primary); background: #f2f2f9; color: var(--c-primary); }
/* turna.com: kartlar 3'lü sıra hâlinde 24px arayla yan yana kayar */
.ld__track { display: grid; grid-auto-flow: column; grid-auto-columns: calc((100% - 48px) / 3); gap: 24px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
.ld__track::-webkit-scrollbar { display: none; }
.ld__track > * { scroll-snap-align: start; }
@media (max-width: 1023px) { .ld__track { grid-auto-columns: calc((100% - 24px) / 2); } }
@media (max-width: 767px) { .ld__track { grid-auto-columns: 86%; gap: 16px; } }
</style>
