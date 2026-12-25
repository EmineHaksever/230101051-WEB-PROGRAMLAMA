<script setup lang="ts">
// ORGANİZMA: "Popüler Rotalar". Ürün türü sekmeleri ve 3 sütunlu (turna.com) güzergâh listesi (ad + başlayan fiyat).
import type { PopularRoute, ProductType } from '~/types'

const props = defineProps<{ routes: PopularRoute[] }>()
const tabs: Array<[ProductType, string]> = [['flight', 'Uçak'], ['hotel', 'Otel'], ['bus', 'Otobüs'], ['ferry', 'Feribot'], ['car', 'Araç']]
const active = ref<ProductType>('flight')
const list = computed(() => props.routes.filter((r) => r.type === active.value))
</script>

<template>
  <section>
    <SectionHeader title="Popüler Rotalar" />
    <div class="pr__tabs" role="tablist" aria-label="Rota türü">
      <button v-for="[t, l] in tabs" :key="t" type="button" role="tab" :aria-selected="active === t" :class="{ on: active === t }" @click="active = t">{{ l }}</button>
    </div>
    <ul class="pr__grid">
      <li v-for="r in list" :key="r.productId">
        <NuxtLink :to="verticalRoutePath(r)"><strong>{{ r.label }}</strong><span>{{ formatPrice(r.price) }}</span></NuxtLink>
      </li>
    </ul>
    <p v-if="!list.length" class="pr__empty">Bu tür için henüz popüler rota yok.</p>
  </section>
</template>

<style scoped>
.pr__tabs { display: flex; gap: 8px; margin-bottom: 24px; overflow-x: auto; scrollbar-width: none; }
.pr__tabs::-webkit-scrollbar { display: none; }
.pr__tabs button { height: 36px; padding: 0 12px; border: 1px solid transparent; border-radius: 10px; background: transparent; font-size: 16px; color: var(--c-text); white-space: nowrap; }
.pr__tabs button:hover { background: var(--c-bg-soft); }
.pr__tabs button.on { border-color: var(--c-primary); background: #f2f2f9; color: var(--c-primary); }
/* turna.com: 4 sütun, 16px ara; rota adı 18px/500, fiyat 16px gri */
.pr__grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px 16px; }
.pr__grid a { display: flex; flex-direction: column; gap: 4px; }
.pr__grid strong { font-size: 18px; line-height: 26px; font-weight: 500; color: var(--c-text); }
.pr__grid a:hover strong { color: var(--c-primary); text-decoration: underline; }
.pr__grid span { font-size: 16px; line-height: 21px; color: #4a5565; }
.pr__empty { color: var(--c-text-soft); }
@media (min-width: 1280px) { .pr__grid { grid-template-columns: repeat(4, 1fr); } } /* turna.com xl: 4 sütun */
@media (max-width: 1023px) { .pr__grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 575px) { .pr__grid { grid-template-columns: 1fr; } .pr__grid strong { font-size: 16px; } }
</style>
