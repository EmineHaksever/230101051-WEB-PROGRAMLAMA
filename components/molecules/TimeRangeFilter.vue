<script setup lang="ts">
// MOLEKÜL: İki tutamaklı saat aralığı kaydırıcısı (00:00 - 24:00, 30 dakikalık adım). Değerler dakika cinsindendir.
// Sürüklerken yalnızca yazı değişir; tutamak bırakılınca "change" yayılır.
const DAY = DAY_MINUTES
const STEP = 30
const props = defineProps<{ label: string; from: number; to: number }>()
const emit = defineEmits<{ change: [range: { from: number; to: number }] }>()
const lo = ref(props.from)
const hi = ref(props.to)
watch(() => [props.from, props.to], () => { lo.value = props.from; hi.value = props.to })

const text = computed(() => (lo.value === 0 && hi.value === DAY ? 'Herhangi bir zaman' : `${minutesToClock(lo.value)} - ${minutesToClock(hi.value)}`))
// Tutamaklar birbirini geçemez
function onLow(e: Event): void {
  const el = e.target as HTMLInputElement
  lo.value = Math.min(Number(el.value), hi.value - STEP)
  el.value = String(lo.value)
}
function onHigh(e: Event): void {
  const el = e.target as HTMLInputElement
  hi.value = Math.max(Number(el.value), lo.value + STEP)
  el.value = String(hi.value)
}
</script>

<template>
  <div class="tr">
    <p class="tr__lbl">{{ label }} <b>{{ text }}</b></p>
    <div class="tr__track" :style="{ '--lo': lo / DAY, '--hi': hi / DAY }">
      <input type="range" min="0" :max="DAY" :step="STEP" :value="lo" :aria-label="`${label}: en erken`" :aria-valuetext="minutesToClock(lo)" @input="onLow" @change="emit('change', { from: lo, to: hi })">
      <input type="range" min="0" :max="DAY" :step="STEP" :value="hi" :aria-label="`${label}: en geç`" :aria-valuetext="minutesToClock(hi)" @input="onHigh" @change="emit('change', { from: lo, to: hi })">
    </div>
    <div class="tr__ends"><span>00:00</span><span>24:00</span></div>
  </div>
</template>

<style scoped>
.tr__lbl { font-size: 14px; line-height: 20px; color: var(--c-text); }
.tr__lbl b { font-weight: 600; }
.tr__track { position: relative; height: 16px; margin: 20px 2px 10px; }
.tr__track::before, .tr__track::after { content: ''; position: absolute; top: 6px; height: 4px; border-radius: 4px; }
.tr__track::before { left: 0; right: 0; background: #d6d9de; }
/* Tutamak merkezi 8px içeriden başlar */
.tr__track::after { left: calc(8px + var(--lo) * (100% - 16px)); right: calc(8px + (1 - var(--hi)) * (100% - 16px)); background: var(--c-primary); }
.tr__track input { position: absolute; inset: 0; z-index: 1; width: 100%; height: 16px; margin: 0; background: none; appearance: none; pointer-events: none; }
.tr__track input:focus { outline: none; }
.tr__track input::-webkit-slider-thumb { appearance: none; width: 16px; height: 16px; border: 0; border-radius: 50%; background: var(--c-primary); cursor: pointer; pointer-events: auto; }
.tr__track input::-moz-range-thumb { width: 16px; height: 16px; border: 0; border-radius: 50%; background: var(--c-primary); cursor: pointer; pointer-events: auto; }
.tr__track input:focus-visible::-webkit-slider-thumb { box-shadow: 0 0 0 4px rgba(1, 0, 127, 0.2); }
.tr__track input:focus-visible::-moz-range-thumb { box-shadow: 0 0 0 4px rgba(1, 0, 127, 0.2); }
.tr__ends { display: flex; justify-content: space-between; font-size: 12px; line-height: 16px; color: var(--c-text-muted); }
</style>
