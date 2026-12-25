<script setup lang="ts">
// ORGANİZMA: Ürün foto galerisi (büyük görsel, küçük resimler, önceki/sonraki).
import type { ProductType } from '~/types'

const props = defineProps<{ photos: number[]; alt: string; type: ProductType }>()
const active = ref(0)
function go(i: number): void {
  const n = props.photos.length
  if (n) active.value = (i + n) % n
}
</script>

<template>
  <div class="gal">
    <div class="gal__main">
      <BaseImage :photo="photos[active]" :alt="`${alt} – fotoğraf ${active + 1}`" :width="1200" ratio="16 / 10" eager :fallback-icon="productTypeIcons[type]" />
      <template v-if="photos.length > 1">
        <button type="button" class="gal__nav gal__prev" aria-label="Önceki fotoğraf" @click="go(active - 1)"><BaseIcon name="chevronLeft" /></button>
        <button type="button" class="gal__nav gal__next" aria-label="Sonraki fotoğraf" @click="go(active + 1)"><BaseIcon name="chevronRight" /></button>
        <span class="gal__count">{{ active + 1 }} / {{ photos.length }}</span>
      </template>
    </div>
    <div v-if="photos.length > 1" class="gal__thumbs">
      <button v-for="(p, i) in photos" :key="p" type="button" :class="{ 'gal__thumb--on': i === active }" :aria-label="`${i + 1}. fotoğraf`" @click="active = i">
        <BaseImage :photo="p" :alt="''" :width="200" ratio="4 / 3" :fallback-icon="productTypeIcons[type]" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.gal__main { position: relative; border-radius: var(--radius-lg); overflow: hidden; }
.gal__nav { position: absolute; top: 50%; transform: translateY(-50%); width: 42px; height: 42px; border-radius: 50%; border: 0; background: rgba(255, 255, 255, 0.92); display: grid; place-items: center; }
.gal__prev { left: 12px; }
.gal__next { right: 12px; }
.gal__count { position: absolute; right: 12px; bottom: 12px; background: rgba(0, 0, 0, 0.6); color: #fff; padding: 2px 10px; border-radius: 99px; font-size: 12px; }
.gal__thumbs { display: grid; grid-template-columns: repeat(auto-fill, minmax(90px, 1fr)); gap: 8px; margin-top: 10px; }
.gal__thumbs button { border: 2px solid transparent; border-radius: var(--radius-sm); overflow: hidden; padding: 0; background: none; opacity: 0.7; }
.gal__thumbs .gal__thumb--on { border-color: var(--c-purple); opacity: 1; }
</style>
