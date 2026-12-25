<script setup lang="ts">
// MOLEKÜL: Yatay kaydırmalı listeler için küçük ürün kutusu (fırsatlar, son bakılanlar).
import type { Product } from '~/types'

defineProps<{ product: Product }>()
</script>

<template>
  <NuxtLink :to="`/urun/${product.id}`" class="pt">
    <BaseImage :photo="product.photos[0]" :alt="product.title" :width="400" ratio="4 / 3" :fallback-icon="productTypeIcons[product.type]" />
    <div class="pt__body">
      <span class="pt__type"><BaseIcon :name="productTypeIcons[product.type]" :size="14" />{{ productTypeLabels[product.type] }} · {{ product.city }}</span>
      <strong>{{ product.title }}</strong>
      <BasePrice :value="product.price" :old-price="product.oldPrice" :unit="product.unit" size="sm" />
    </div>
  </NuxtLink>
</template>

<style scoped>
.pt { display: flex; flex-direction: column; border-radius: var(--radius); overflow: hidden; background: #fff; border: 1px solid var(--c-border); height: 100%; }
.pt:hover { box-shadow: var(--shadow); }
.pt__body { padding: 12px; display: flex; flex-direction: column; gap: 4px; flex: 1; }
.pt__type { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; color: var(--c-purple); font-weight: 600; }
.pt strong { font-size: 14.5px; line-height: 1.3; flex: 1; }
</style>
