<script setup lang="ts">
// MOLEKÜL: En düşük / en yüksek fiyat aralığı girişi. Uygula'ya basınca değeri yayar.
const props = defineProps<{ min?: number; max?: number; boundsMin: number; boundsMax: number }>()
const emit = defineEmits<{ apply: [range: { min?: number; max?: number }] }>()
const minText = ref(props.min?.toString() ?? '')
const maxText = ref(props.max?.toString() ?? '')
watch(() => [props.min, props.max], () => {
  minText.value = props.min?.toString() ?? ''
  maxText.value = props.max?.toString() ?? ''
})
const error = computed(() => (minText.value && maxText.value && Number(minText.value) > Number(maxText.value) ? 'En düşük fiyat en yüksekten büyük olamaz.' : ''))
function apply(): void {
  if (error.value) return
  emit('apply', { min: minText.value ? Number(minText.value) : undefined, max: maxText.value ? Number(maxText.value) : undefined })
}
</script>

<template>
  <div class="pr">
    <div class="pr__row">
      <BaseInput id="price-min" v-model="minText" inputmode="numeric" :placeholder="`${boundsMin}`" :invalid="!!error" />
      <span>–</span>
      <BaseInput id="price-max" v-model="maxText" inputmode="numeric" :placeholder="`${boundsMax}`" :invalid="!!error" />
    </div>
    <p v-if="error" class="pr__err">{{ error }}</p>
    <BaseButton size="sm" variant="secondary" block @click="apply">Uygula</BaseButton>
  </div>
</template>

<style scoped>
.pr { display: flex; flex-direction: column; gap: 10px; }
.pr__row { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 6px; }
.pr__row :deep(input) { height: 40px; }
.pr__err { color: var(--c-danger); font-size: 12px; }
</style>
