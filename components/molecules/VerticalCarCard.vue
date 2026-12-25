<script setup lang="ts">
import { mdiCarShiftPattern, mdiGasStation, mdiCarSeat } from '@mdi/js'
import type { Product } from '~/types'

defineProps<{ car: Product }>()
</script>

<template>
  <NuxtLink :to="'/urun/' + car.id" class="vehicle">
    <header>
      <div>{{ car.title.replace(/ veya benzeri$/, '') }}<small>veya benzeri</small></div>
      <div class="logo"><BaseBrandLogo :slug="car.brandSlug">{{ car.brandSlug }}</BaseBrandLogo></div>
    </header>
    <BaseImage class="model" :photo="car.photos[0]" alt="" ratio="auto" fallback-icon="car" />
    <div class="specs">
      <span v-for="(path, i) in [mdiCarShiftPattern, mdiGasStation, mdiCarSeat]" :key="path">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path :d="path" /></svg>
        {{ car.features[i] }}
      </span>
    </div>
    <div class="price">{{ formatPrice(car.price) }}</div>
  </NuxtLink>
</template>

<style scoped>
.vehicle { flex: 0 0 min(400px, 100%); height: 355px; border: 1px solid #e1e1ef; border-radius: 10px; padding: 24px; color: #1d1e20; scroll-snap-align: start; }
header { display: flex; justify-content: space-between; font-size: 16px; line-height: 24px; font-weight: 600; }
small, .specs { font-size: 14px; line-height: 20px; font-weight: 400; }
small { display: block; color: #585b5e; }
.logo { width: 66px; height: 35px; }
.model { margin: 32px 0 24px; height: 110px; background: white; }
.model :deep(img) { object-fit: contain; }
.specs, span { display: flex; align-items: center; gap: 6px; }
.specs { gap: 24px; }
.price { margin-top: 24px; border-top: 1px solid #e1e1ef; padding-top: 22px; font-size: 20px; line-height: 28px; font-weight: 600; }
@media (max-width: 450px) { .vehicle { padding-inline: 12px; } .specs { gap: 8px; font-size: 12px; } }
</style>
