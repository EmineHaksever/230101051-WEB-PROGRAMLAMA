<script setup lang="ts">
// MOLEKÜL: Yolcu / konuk seçimi (turna.com düzeni). Her satırda ad, yaş aralığı ve 28px'lik yuvarlak -/+ düğmeleri;
// uçakta altta Ekonomi/Business seçimi, en altta "Tamam". Sayıları üst bileşen tutar (v-model:counts, v-model:cabin).
import type { PassengerRow } from '~/types'

const props = withDefaults(defineProps<{ rows: PassengerRow[]; cabins?: string[] }>(), { cabins: () => [] })
const counts = defineModel<Record<string, number>>('counts', { required: true })
const cabin = defineModel<string>('cabin', { default: '' })
const emit = defineEmits<{ done: [] }>()
const total = computed(() => Object.values(counts.value).reduce((a, b) => a + b, 0))
function change(row: PassengerRow, d: number): void {
  const next = (counts.value[row.key] ?? 0) + d
  if (next < row.min || next > row.max || (d > 0 && total.value >= 9)) return
  counts.value = { ...counts.value, [row.key]: next }
}
</script>

<template>
  <div class="pp" @mousedown.prevent>
    <div v-for="r in props.rows" :key="r.key" class="pp__row">
      <div class="pp__lbl"><span>{{ r.label }}</span><small v-if="r.sub">{{ r.sub }}</small></div>
      <div class="pp__ctr">
        <button type="button" :disabled="(counts[r.key] ?? 0) <= r.min" :aria-label="`${r.label} azalt`" @click="change(r, -1)"><BaseIcon name="minus" :size="20" /></button>
        <span aria-live="polite">{{ counts[r.key] ?? 0 }}</span>
        <button type="button" :disabled="(counts[r.key] ?? 0) >= r.max || total >= 9" :aria-label="`${r.label} artır`" @click="change(r, 1)"><BaseIcon name="plus" :size="20" /></button>
      </div>
    </div>
    <div v-if="cabins.length" class="pp__row pp__cabins">
      <button v-for="c in cabins" :key="c" type="button" :class="{ on: cabin === c }" @click="cabin = c">{{ c }}</button>
    </div>
    <div class="pp__foot"><button type="button" class="pp__done" @click="emit('done')">Tamam</button></div>
  </div>
</template>

<style scoped>
/* turna.com: 318px, satırlar 16px iç boşluk ve alt çizgi, sayaç düğmeleri 28px lacivert (pasifken açık gri), Tamam 50px */
.pp { position: absolute; top: calc(100% + 8px); left: 50%; transform: translateX(-50%); z-index: 30; width: 318px; background: #fff; border-radius: 10px; box-shadow: 0 16px 50px 2px rgba(20, 20, 20, 0.2); }
.pp__row { display: flex; align-items: center; justify-content: space-between; min-height: 77px; padding: 16px; border-bottom: 1px solid var(--c-border); }
.pp__lbl { display: flex; flex-direction: column; }
.pp__lbl span { font-size: 16px; line-height: 24px; font-weight: 500; color: var(--c-text); }
.pp__lbl small { font-size: 14px; line-height: 20px; color: var(--c-text-soft); }
.pp__ctr { display: flex; align-items: center; gap: 8px; }
.pp__ctr span { width: 20px; text-align: center; font-size: 16px; font-weight: 500; }
.pp__ctr button { width: 28px; height: 28px; border-radius: 50%; border: 0; padding: 0; display: grid; place-items: center; background: var(--c-primary); color: #fff; }
.pp__ctr button:disabled { background: #ebedef; color: #a6a8a9; cursor: default; }
.pp__cabins { gap: 8px; min-height: 78px; }
.pp__cabins button { flex: 1; height: 46px; border-radius: 10px; border: 1px solid var(--c-border); background: #fff; font-size: 14px; color: var(--c-text); }
.pp__cabins button.on { background: #f2f2f9; border-color: var(--c-primary); color: var(--c-primary); }
.pp__foot { padding: 16px; }
.pp__done { width: 100%; height: 50px; border: 0; border-radius: 10px; background: var(--c-primary); color: #fff; font-size: 16px; font-weight: 500; }
.pp__done:hover { background: var(--c-primary-dark); }
</style>
