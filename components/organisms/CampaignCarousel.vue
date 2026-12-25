<script setup lang="ts">
// ORGANİZMA: Kampanya kaydırıcısı. Turna'daki gibi masaüstünde 4 kart görünür (24px ara), ok yoktur;
// altta her kaydırma adımı için bir nokta vardır, seçili nokta uzun ve laciverttir. Mobilde parmakla kaydırılır.
import type { Campaign } from '~/types'

const props = withDefaults(defineProps<{ campaigns: Campaign[]; title?: string; linkText?: string }>(), { title: 'Kampanyalar', linkText: 'Tümünü Gör' })
const track = ref<HTMLElement | null>(null)
const index = ref(0)
const perPage = ref(4)
const steps = computed(() => Math.max(1, props.campaigns.length - perPage.value + 1))
function measure(): void {
  perPage.value = window.innerWidth < 768 ? 1 : window.innerWidth < 1024 ? 2 : 4
}
function stepWidth(): number {
  const el = track.value
  const first = el?.firstElementChild as HTMLElement | null
  return first ? first.offsetWidth + 24 : 1
}
function go(i: number): void {
  index.value = Math.min(Math.max(i, 0), steps.value - 1)
  track.value?.scrollTo({ left: index.value * stepWidth(), behavior: 'smooth' })
}
function onScroll(): void {
  const el = track.value
  if (el) index.value = Math.min(steps.value - 1, Math.round(el.scrollLeft / stepWidth()))
}
onMounted(() => { measure(); window.addEventListener('resize', measure) })
onBeforeUnmount(() => window.removeEventListener('resize', measure))
</script>

<template>
  <section class="car">
    <SectionHeader :title="title" :link-text="linkText" to="/kampanyalar" />
    <div ref="track" class="car__track" @scroll.passive="onScroll">
      <CampaignCard v-for="c in campaigns" :key="c.slug" class="car__item" :campaign="c" />
    </div>
    <div v-if="steps > 1" class="car__dots">
      <button v-for="i in steps" :key="i" type="button" :class="{ on: i - 1 === index }" :aria-label="`${i}. kampanyaya git`" @click="go(i - 1)" />
    </div>
  </section>
</template>

<style scoped>
/* turna.com: 913px kapta 4 kart (210px) ve 24.33px ara; kartlar container kenarından başlar */
.car__track { display: grid; grid-auto-flow: column; grid-auto-columns: calc((100% - 73px) / 4); gap: 24.33px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
.car__track::-webkit-scrollbar { display: none; }
.car__item { scroll-snap-align: start; }
.car__dots { display: flex; justify-content: center; flex-wrap: wrap; gap: 8px; margin-top: 40px; }
.car__dots button { width: 12px; height: 12px; border-radius: 999px; border: 0; background: #cfd3da; padding: 0; transition: width 0.2s, background 0.2s; }
.car__dots button.on { width: 32px; background: var(--c-primary); }
@media (max-width: 1023px) { .car__track { grid-auto-columns: calc((100% - 24px) / 2); } }
@media (max-width: 767px) { .car__track { grid-auto-columns: 84%; gap: 16px; } .car__dots { margin-top: 24px; } }
</style>
