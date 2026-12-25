<script setup lang="ts">
// ATOM: Fiyat metni (TL biçimli). oldPrice varsa üstü çizili gösterilir.
withDefaults(defineProps<{ value: number; oldPrice?: number; unit?: string; size?: 'sm' | 'md' | 'lg' }>(), { oldPrice: undefined, unit: '', size: 'md' })
</script>

<template>
  <span class="price" :class="`price--${size}`">
    <s v-if="oldPrice && oldPrice > value" class="price__old">{{ formatPrice(oldPrice) }}</s>
    <strong class="price__now">{{ formatPrice(value) }}</strong>
    <span v-if="unit" class="price__unit">/ {{ unit }}</span>
  </span>
</template>

<style scoped>
.price { display: inline-flex; align-items: baseline; flex-wrap: wrap; gap: 6px; }
.price__old { color: var(--c-text-muted); font-size: 0.8em; }
.price__now { color: var(--c-text); font-weight: 700; }
.price__unit { color: var(--c-text-muted); font-size: 12px; }
.price--sm { font-size: 14px; }
.price--md { font-size: 19px; }
.price--lg { font-size: 26px; }
</style>
