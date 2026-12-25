<script setup lang="ts">
// ORGANİZMA: Başlıklı, yatay kaydırmalı ürün şeridi (fırsatlar, son dakika, benzer ürünler, son bakılanlar).
import type { Product } from '~/types'

withDefaults(defineProps<{ title: string; products: Product[]; loading?: boolean; moreTo?: string }>(), { loading: false, moreTo: '' })
const track = ref<HTMLElement | null>(null)
function scroll(dir: number): void {
  track.value?.scrollBy({ left: dir * 300, behavior: 'smooth' })
}
</script>

<template>
  <section v-if="loading || products.length" class="pr-rail">
    <header>
      <h2 class="section-title">{{ title }}</h2>
      <div class="pr-rail__ctl">
        <NuxtLink v-if="moreTo" :to="moreTo" class="pr-rail__more">Tümünü gör</NuxtLink>
        <button type="button" aria-label="Sola kaydır" @click="scroll(-1)"><BaseIcon name="chevronLeft" /></button>
        <button type="button" aria-label="Sağa kaydır" @click="scroll(1)"><BaseIcon name="chevronRight" /></button>
      </div>
    </header>
    <div ref="track" class="pr-rail__track">
      <template v-if="loading"><BaseSkeleton v-for="i in 4" :key="i" height="250px" class="pr-rail__item" /></template>
      <div v-for="p in products" v-else :key="p.id" class="pr-rail__item"><ProductTile :product="p" /></div>
    </div>
  </section>
</template>

<style scoped>
.pr-rail header { display: flex; justify-content: space-between; align-items: center; }
.pr-rail__ctl { display: flex; align-items: center; gap: 6px; margin-bottom: 16px; }
.pr-rail__ctl button { width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--c-border); background: #fff; display: grid; place-items: center; }
.pr-rail__more { color: var(--c-purple); font-weight: 600; margin-right: 8px; font-size: 14px; }
.pr-rail__track { display: grid; grid-auto-flow: column; grid-auto-columns: calc((100% - 54px) / 4); gap: 18px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; padding-bottom: 4px; }
.pr-rail__item { scroll-snap-align: start; }
@media (max-width: 991px) { .pr-rail__track { grid-auto-columns: 45%; } }
@media (max-width: 575px) { .pr-rail__track { grid-auto-columns: 78%; } .pr-rail__ctl button { display: none; } }
</style>
