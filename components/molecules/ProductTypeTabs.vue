<script setup lang="ts">
// MOLEKÜL: Ürün sekmeleri (Uçak · Otel · Otobüs · Araç · Feribot · Puan). turna.com'daki gibi her sekme kendi sayfasını
// açan bir bağlantıdır (/ucak-bileti, /otel ...); seçili olan 56px lacivert kutulu, etiket ikonun altında.
import type { ProductType } from '~/types'

withDefaults(defineProps<{ active: ProductType; pointsTo?: string }>(), { pointsTo: '/hesabim' })
const types: ProductType[] = ['flight', 'hotel', 'bus', 'car', 'ferry']
</script>

<template>
  <nav class="tabs" aria-label="Ürün türü">
    <NuxtLink v-for="t in types" :key="t" :to="productLandingPaths[t]" :class="{ 'tabs--on': active === t }" :aria-current="active === t ? 'page' : undefined">
      <span class="tabs__box"><BaseIcon :name="productTypeIcons[t]" :size="32" /></span>
      <span class="tabs__lbl">{{ productTypeLabels[t] }}</span>
    </NuxtLink>
    <NuxtLink v-if="pointsTo" :to="pointsTo">
      <span class="tabs__box"><BaseIcon name="card" :size="32" /></span>
      <span class="tabs__lbl">Puan</span>
    </NuxtLink>
  </nav>
</template>

<style scoped>
.tabs { display: flex; gap: 32px; overflow-x: auto; scrollbar-width: none; }
.tabs::-webkit-scrollbar { display: none; }
.tabs a { display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 56px; color: var(--c-text); font-size: 16px; font-weight: 500; line-height: 24px; }
.tabs__box { width: 56px; height: 56px; border-radius: 10px; display: grid; place-items: center; transition: background 0.15s, color 0.15s; }
.tabs a:hover .tabs__box { background: rgba(1, 0, 127, 0.06); }
.tabs .tabs--on .tabs__box { background: var(--c-primary); color: #fff; }
.tabs .tabs--on .tabs__lbl { color: var(--c-primary); }
@media (max-width: 767px) {
  .tabs { gap: 12px; }
  .tabs a { min-width: 52px; font-size: 14px; }
  .tabs__box { width: 48px; height: 48px; }
}
</style>
