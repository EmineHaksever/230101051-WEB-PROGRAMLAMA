<script setup lang="ts">
// ORGANİZMA: "Sana özel fırsatlar". Mor kutu içinde, indirim kodu olan her ürün kampanyası için bir kupon.
import type { Campaign } from '~/types'

const props = defineProps<{ campaigns: Campaign[] }>()
// turna.com sırası: Uçak, Otobüs, Otel, Araç, Feribot
const order = ['flight', 'bus', 'hotel', 'car', 'ferry']
const items = computed(() =>
  props.campaigns
    .filter((c) => c.code && c.type !== 'all')
    .sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type))
    .slice(0, 6)
    .map((c) => ({ key: c.slug, to: `/kampanyalar/${c.slug}`, label: productTypeLabels[c.type as keyof typeof productTypeLabels], amount: `${c.discountText} İndirim`, icon: productTypeIcons[c.type as keyof typeof productTypeIcons] }))
)
</script>

<template>
  <section v-if="items.length" class="pd">
    <div class="pd__head">
      <h2>Sana özel fırsatlar</h2>
      <NuxtLink to="/kampanyalar" class="pd__btn">Tümünü gör</NuxtLink>
    </div>
    <div class="pd__grid">
      <CouponTicket v-for="i in items" :key="i.key" :icon="i.icon" :label="i.label" :amount="i.amount" :to="i.to" />
    </div>
  </section>
</template>

<style scoped>
/* turna.com: açık mor degrade kutu, 1px çerçeve, 10px köşe; başlık 23px mor; kuponlar yan yana 16px arayla */
.pd { padding: 16px 0 16px 16px; border-radius: 10px; border: 1px solid #dedbf9; background: linear-gradient(#eeecfb, #faf9fd); display: flex; flex-direction: column; gap: 16px; }
.pd__head { display: flex; justify-content: space-between; align-items: center; padding-right: 16px; min-height: 40px; }
.pd__head h2 { font-size: 23px; line-height: 36px; font-weight: 600; color: var(--c-purple); }
.pd__btn { display: inline-flex; align-items: center; height: 40px; padding: 0 16px; border-radius: 10px; background: var(--c-purple); color: #fff; font-size: 14px; font-weight: 500; }
.pd__btn:hover { background: #46297f; }
.pd__grid { display: flex; gap: 16px; padding-right: 16px; overflow-x: auto; scrollbar-width: none; }
.pd__grid::-webkit-scrollbar { display: none; }
@media (max-width: 767px) { .pd__head h2 { font-size: 20px; } }
</style>
