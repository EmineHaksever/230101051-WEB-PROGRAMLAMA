<script setup lang="ts">
// MOLEKÜL: Rezervasyon sayfasının üstündeki "Gidiş Paketi" kutusu: seçilen paket adı, özellikleri ve "Değiştir".
// Yalnızca prop: kalem (sepetten), ürün ayrıntısı (varsa) ve değiştirme adresi.
import type { CartItem, Product } from '~/types'

const props = defineProps<{ item: CartItem; product?: Product; changeTo: string }>()
const features = computed(() => props.product?.variants.find((v) => v.id === props.item.variantId)?.features ?? [])
const isFlight = computed(() => props.item.type === 'flight')
</script>

<template>
  <section class="pk">
    <div class="pk__head">
      <div>
        <p class="pk__eyebrow">{{ isFlight ? 'Gidiş Paketi' : 'Seçiminiz' }}</p>
        <h3>{{ item.variantName }} <small>· {{ item.title }}</small></h3>
      </div>
      <NuxtLink :to="changeTo" class="pk__change">Değiştir</NuxtLink>
    </div>
    <ul v-if="features.length" class="pk__list">
      <li v-for="f in features" :key="f"><BaseIcon name="check" :size="16" />{{ f }}</li>
    </ul>
  </section>
</template>

<style scoped>
.pk { background: #fff; border-radius: 10px; padding: 20px 24px; border: 1px solid var(--c-border); }
.pk__head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
.pk__eyebrow { font-size: 14px; color: var(--c-text-soft); margin-bottom: 2px; }
.pk h3 { font-size: 18px; line-height: 26px; font-weight: 600; }
.pk h3 small { font-size: 14px; font-weight: 400; color: var(--c-text-soft); }
.pk__change { font-size: 14px; font-weight: 600; color: var(--c-purple); white-space: nowrap; }
.pk__change:hover { text-decoration: underline; }
.pk__list { display: flex; flex-wrap: wrap; gap: 8px 20px; margin-top: 12px; font-size: 14px; color: var(--c-text); }
.pk__list li { display: inline-flex; align-items: center; gap: 6px; }
.pk__list .icon { color: var(--c-success); }
</style>
