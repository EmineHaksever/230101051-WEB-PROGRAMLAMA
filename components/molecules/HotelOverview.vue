<script setup lang="ts">
// MOLEKÜL: Otel genel bakış bölümü. 10'luk puan rozeti, değerlendirme özeti ve ikonlu öne çıkan özellikler.
import type { Product } from '~/types'

const props = defineProps<{ product: Product }>()

const score10 = computed(() => Math.min(10, Math.round(props.product.rating * 20) / 10))
const scoreLabel = computed(() => guestLabel(score10.value) || 'Değerlendirildi')

const highlights = computed(() =>
  props.product.features.slice(0, 6).map((label) => ({ label, icon: featureIcon(label, 'checkCircle') }))
)

const boardConcept = computed(() => props.product.subtitle.split(' · ')[1]?.trim() ?? '')
</script>

<template>
  <section id="genel-bakis" class="ho hd-sec">
    <div class="ho__top">
      <div class="ho__rating">
        <span class="ho__badge">{{ score10.toFixed(1) }}</span>
        <div class="ho__rating-text">
          <strong>{{ scoreLabel }}</strong>
          <span class="ho__dot" aria-hidden="true">·</span>
          <a href="#yorumlar" class="ho__reviews">{{ product.reviewCount }} değerlendirme</a>
        </div>
      </div>

      <div class="ho__tags">
        <BaseBadge v-if="boardConcept" tone="purple">{{ boardConcept }}</BaseBadge>
        <BaseBadge v-if="product.stock <= 5" tone="danger">Son {{ product.stock }} oda</BaseBadge>
        <BaseBadge v-for="t in product.tags.slice(0, 2)" :key="t" tone="neutral">{{ t }}</BaseBadge>
      </div>
    </div>

    <div v-if="highlights.length" class="ho__feats">
      <h2 class="ho__sub">Öne Çıkan Olanaklar</h2>
      <ul class="ho__grid">
        <li v-for="item in highlights" :key="item.label" class="ho__item">
          <span class="ho__icon"><BaseIcon :name="item.icon" :size="20" /></span>
          <span>{{ item.label }}</span>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.ho { padding: 28px 0; border-bottom: 1px solid var(--c-border); }
.ho__top { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px; }
.ho__rating { display: flex; align-items: center; gap: 12px; }
.ho__badge { display: inline-flex; align-items: center; justify-content: center; min-width: 50px; height: 42px; padding: 0 12px; border-radius: var(--radius); background: var(--c-primary); color: #fff; font-size: 19px; font-weight: 700; }
.ho__rating-text { display: flex; align-items: baseline; flex-wrap: wrap; gap: 6px; font-size: 16px; }
.ho__rating-text strong { font-size: 18px; color: var(--c-text); }
.ho__dot { color: var(--c-text-muted); }
.ho__reviews { color: var(--c-purple); font-weight: 600; font-size: 14.5px; }
.ho__reviews:hover { text-decoration: underline; }
.ho__tags { display: flex; flex-wrap: wrap; gap: 8px; }
.ho__feats { margin-top: 22px; }
.ho__sub { font-size: 17px; margin-bottom: 14px; color: var(--c-text); }
.ho__grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.ho__item { display: flex; align-items: center; gap: 10px; padding: 12px 14px; border-radius: var(--radius); background: var(--c-bg-soft); font-size: 14.5px; font-weight: 500; color: var(--c-text); }
.ho__icon { width: 34px; height: 34px; border-radius: 8px; background: #fff; color: var(--c-purple); display: grid; place-items: center; flex-shrink: 0; box-shadow: var(--shadow-sm); }
@media (max-width: 991px) { .ho__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 575px) { .ho__grid { grid-template-columns: 1fr; } }
</style>
