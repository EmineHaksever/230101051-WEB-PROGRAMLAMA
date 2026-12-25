<script setup lang="ts">
// MOLEKÜL: Adet seçici (- sayı +). Sınırlar min/max ile verilir.
const model = defineModel<number>({ default: 1 })
const props = withDefaults(defineProps<{ min?: number; max?: number; label?: string }>(), { min: 1, max: 9, label: 'Adet' })
function change(delta: number): void {
  model.value = Math.min(props.max, Math.max(props.min, model.value + delta))
}
</script>

<template>
  <div class="qty" role="group" :aria-label="label">
    <button type="button" :disabled="model <= min" aria-label="Azalt" @click="change(-1)"><BaseIcon name="minus" :size="18" /></button>
    <output aria-live="polite">{{ model }}</output>
    <button type="button" :disabled="model >= max" aria-label="Artır" @click="change(1)"><BaseIcon name="plus" :size="18" /></button>
  </div>
</template>

<style scoped>
.qty { display: inline-flex; align-items: center; border: 1.5px solid var(--c-border); border-radius: var(--radius-sm); height: 38px; }
.qty button { width: 36px; height: 100%; border: 0; background: none; display: grid; place-items: center; color: var(--c-primary); }
.qty button:disabled { color: var(--c-text-muted); cursor: not-allowed; }
.qty output { min-width: 28px; text-align: center; font-weight: 700; }
</style>
