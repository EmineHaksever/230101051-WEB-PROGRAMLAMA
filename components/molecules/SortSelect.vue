<script setup lang="ts">
// MOLEKÜL: Sıralama seçimi.
import type { SortOption } from '~/types'

const model = defineModel<SortOption>({ default: 'recommended' })
const options: Array<{ value: SortOption; label: string }> = [
  { value: 'recommended', label: 'Önerilen' },
  { value: 'price-asc', label: 'En düşük fiyat' },
  { value: 'price-desc', label: 'En yüksek fiyat' },
  { value: 'rating', label: 'En yüksek puan' },
  { value: 'newest', label: 'En yeni' }
]
const proxy = computed({ get: () => model.value as string, set: (v: string) => { model.value = v as SortOption } })
</script>

<template>
  <div class="sort">
    <label for="sort-select"><BaseIcon name="sort" :size="18" />Sırala</label>
    <BaseSelect id="sort-select" v-model="proxy" :options="options" />
  </div>
</template>

<style scoped>
.sort { display: flex; align-items: center; gap: 8px; }
.sort label { display: inline-flex; align-items: center; gap: 4px; font-size: 14px; color: var(--c-text-soft); white-space: nowrap; }
.sort :deep(select) { height: 40px; min-width: 180px; }
</style>
