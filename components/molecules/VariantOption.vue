<script setup lang="ts">
// MOLEKÜL: Ürün seçeneği kartı (tarife paketi, oda tipi, koltuk tipi, güvence paketi).
import type { ProductVariant } from '~/types'

defineProps<{ variant: ProductVariant; selected: boolean; unit: string }>()
defineEmits<{ select: [] }>()
</script>

<template>
  <button type="button" class="vo" :class="{ 'vo--on': selected }" :aria-pressed="selected" @click="$emit('select')">
    <span class="vo__head"><strong>{{ variant.name }}</strong><BaseIcon v-if="selected" name="checkCircle" :size="20" /></span>
    <span class="muted">{{ variant.description }}</span>
    <ul><li v-for="f in variant.features" :key="f"><BaseIcon name="check" :size="15" />{{ f }}</li></ul>
    <BasePrice :value="variant.price" :unit="unit" size="sm" />
  </button>
</template>

<style scoped>
.vo { display: flex; flex-direction: column; gap: 6px; text-align: left; border: 1.5px solid var(--c-border); border-radius: var(--radius); padding: 14px; background: #fff; font-size: 13.5px; height: 100%; }
.vo--on { border-color: var(--c-purple); background: var(--c-purple-light); }
.vo__head { display: flex; justify-content: space-between; color: var(--c-purple); }
.vo__head strong { color: var(--c-text); font-size: 15px; }
.vo ul { display: flex; flex-direction: column; gap: 3px; margin: 4px 0; flex: 1; }
.vo li { display: flex; gap: 4px; color: var(--c-text-soft); }
.vo li .icon { color: var(--c-success); }
</style>
