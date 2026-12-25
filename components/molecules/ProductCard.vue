<script setup lang="ts">
// MOLEKÜL: Ürün kartı (liste, arama, benzer ürünler). Favori, hızlı bakış ve sepete ekleme olaylarını yayar.
import type { Product } from '~/types'

const props = withDefaults(defineProps<{ product: Product; favorite?: boolean; brandName?: string }>(), { favorite: false, brandName: '' })
defineEmits<{ favorite: []; quickView: []; add: [] }>()
const discount = computed(() => (props.product.oldPrice ? Math.round((1 - props.product.price / props.product.oldPrice) * 100) : 0))
const isTrip = computed(() => isTripType(props.product.type))
</script>

<template>
  <article class="pc">
    <NuxtLink :to="`/urun/${product.id}`" class="pc__media">
      <BaseImage :photo="product.photos[0]" :alt="product.title" :width="600" ratio="16 / 10" :fallback-icon="productTypeIcons[product.type]" />
      <BaseBadge v-if="discount >= 5" tone="danger" class="pc__discount">%{{ discount }} indirim</BaseBadge>
    </NuxtLink>
    <button type="button" class="pc__fav" :class="{ 'pc__fav--on': favorite }" :aria-pressed="favorite" :aria-label="favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'" @click="$emit('favorite')">
      <BaseIcon :name="favorite ? 'heart' : 'heartOutline'" :size="20" />
    </button>
    <div class="pc__body">
      <div class="pc__meta">
        <BaseBadge tone="purple"><BaseIcon :name="productTypeIcons[product.type]" :size="14" />{{ productTypeLabels[product.type] }}</BaseBadge>
        <span v-if="product.rating" class="pc__rating"><BaseIcon name="star" :size="14" />{{ product.rating.toFixed(1) }} <small>({{ product.reviewCount }})</small></span>
      </div>
      <NuxtLink :to="`/urun/${product.id}`" class="pc__title">{{ product.title }}</NuxtLink>
      <p class="pc__sub">
        <span v-if="product.type !== 'hotel'" class="pc__logo"><BaseBrandLogo :slug="product.brandSlug">{{ product.subtitle.slice(0, 2).toLocaleUpperCase('tr-TR') }}</BaseBrandLogo></span>
        {{ brandName || product.subtitle }}</p>
      <p v-if="isTrip && product.date" class="pc__trip"><BaseIcon name="calendar" :size="15" />{{ formatShortDate(product.date) }} · {{ product.time }} – {{ product.arrivalTime }}</p>
      <p v-else class="pc__trip"><BaseIcon name="pin" :size="15" />{{ product.city }}</p>
      <div class="pc__foot">
        <BasePrice :value="product.price" :old-price="product.oldPrice" :unit="product.unit" />
        <div class="pc__actions">
          <button type="button" class="pc__quick" aria-label="Hızlı bakış" @click="$emit('quickView')"><BaseIcon name="eye" :size="20" /></button>
          <BaseButton size="sm" @click="$emit('add')">Sepete ekle</BaseButton>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.pc { position: relative; display: flex; flex-direction: column; background: #fff; border: 1px solid var(--c-border); border-radius: var(--radius); overflow: hidden; transition: box-shadow 0.2s, transform 0.2s; }
.pc:hover { box-shadow: var(--shadow); transform: translateY(-2px); }
.pc__media { position: relative; display: block; }
.pc__discount { position: absolute; left: 10px; top: 10px; }
.pc__fav { position: absolute; right: 10px; top: 10px; width: 38px; height: 38px; border-radius: 50%; border: 0; background: rgba(255, 255, 255, 0.92); display: grid; place-items: center; color: var(--c-text-soft); box-shadow: var(--shadow-sm); }
.pc__fav--on { color: var(--c-danger); }
.pc__body { padding: 14px; display: flex; flex-direction: column; gap: 6px; flex: 1; }
.pc__meta { display: flex; justify-content: space-between; align-items: center; }
.pc__rating { display: inline-flex; align-items: center; gap: 3px; font-size: 13px; font-weight: 600; color: #b97800; }
.pc__rating small { color: var(--c-text-muted); font-weight: 400; }
.pc__title { font-weight: 700; font-size: 16px; line-height: 1.3; }
.pc__title:hover { color: var(--c-purple); }
.pc__logo { display: inline-grid; place-items: center; vertical-align: middle; width: 36px; height: 26px; margin-right: 6px; color: var(--c-primary); background: var(--c-bg-soft); border-radius: 4px; }
.pc__sub { color: var(--c-text-soft); font-size: 13.5px; }
.pc__trip { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--c-text-soft); }
.pc__foot { margin-top: auto; padding-top: 10px; display: flex; align-items: flex-end; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.pc__actions { display: flex; align-items: center; gap: 6px; }
.pc__quick { width: 34px; height: 34px; border-radius: var(--radius-sm); border: 1px solid var(--c-border); background: #fff; display: grid; place-items: center; color: var(--c-text-soft); }
.pc__quick:hover { color: var(--c-purple); border-color: var(--c-purple); }
</style>
