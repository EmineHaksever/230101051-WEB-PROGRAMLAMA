<script setup lang="ts">
import type { Paginated, Product } from '~/types'

const props = defineProps<{ fallback: Product[] }>()
const { data } = await useApiData<Paginated<Product>>('vertical-cars', '/products', { type: 'car', limit: 50, sort: 'price-asc' })
const rail = ref<HTMLElement>()
const active = ref(0)
const cars = computed(() => data.value?.items ?? props.fallback)
const group = (car: Product) => car.subtitle.split(' · ')[1] || 'Diğer'
const labels = computed(() => [...new Set(cars.value.map(group))])
const selected = computed(() => cars.value.filter(car => group(car) === labels.value[active.value]))
function move(direction: number) {
  const el = rail.value
  if (!el) return
  el.scrollBy({ left: direction * ((el.firstElementChild?.clientWidth ?? 398) + 26), behavior: 'smooth' })
}
</script>

<template>
  <section v-if="labels.length">
    <SectionHeader class="heading" title="Popüler Kiralık Araçlar" />
    <VerticalTabsBar class="filters" :labels="labels" :active="active" @select="active = $event" />
    <div class="frame">
      <div :key="active" ref="rail" class="cars">
        <VerticalCarCard v-for="car in selected" :key="car.id" :car="car" />
      </div>
      <button type="button" aria-label="Önceki araç" @click="move(-1)"><BaseIcon name="chevronLeft" /></button>
      <button type="button" aria-label="Sonraki araç" @click="move(1)"><BaseIcon name="chevronRight" /></button>
    </div>
  </section>
</template>

<style scoped>
section .heading, section .filters { margin-bottom: 32px; }
.frame { position: relative; }
.cars { display: flex; overflow-x: auto; gap: 24px; scroll-snap-type: x mandatory; scrollbar-width: none; }
button { position: absolute; top: calc(50% - 24px); left: -12px; width: 48px; height: 48px; background: white; border-radius: 50%; border: none; box-shadow: 0 2px 12px #0002; color: #01007f; }
button:last-child { left: auto; right: -12px; }
@media (min-width: 1300px) { button { left: -24px; } button:last-child { right: -24px; } }
</style>
