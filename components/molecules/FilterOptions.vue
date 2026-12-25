<script setup lang="ts">
// MOLEKÜL: Filtre seçenekleri (onay kutusu ya da tek seçim). İsteğe bağlı arama kutusu ve "Tümünü göster" vardır.
// Seçimi kendisi tutmaz: tıklanan değeri "toggle" ile yayar. #option etiketi, #after satır sonunu değiştirir.
import type { FilterOption } from '~/utils/filterOptions'

const props = withDefaults(defineProps<{ options: FilterOption[]; selected: string[]; type?: 'checkbox' | 'radio'; name?: string; limit?: number; search?: string }>(), {
  type: 'checkbox', name: 'filter', limit: 0, search: ''
})
defineEmits<{ toggle: [value: string] }>()
const query = ref('')
const showAll = ref(false)
// Seçim temizlenince arama metni de temizlenir
watch(() => props.selected.length, (now, before) => { if (!now && before) query.value = '' })
const matching = computed(() => {
  const q = query.value.trim().toLocaleLowerCase('tr-TR')
  return q ? props.options.filter((o) => o.label.toLocaleLowerCase('tr-TR').includes(q)) : props.options
})
const visible = computed(() => (props.limit && !showAll.value ? matching.value.slice(0, props.limit) : matching.value))
</script>

<template>
  <div class="fo">
    <div v-if="search" class="fo__search">
      <input v-model="query" type="search" placeholder="Ara" :aria-label="search">
      <BaseIcon name="search" :size="20" />
    </div>
    <div class="fo__list" :class="{ 'fo__list--scroll': search }">
      <div v-for="o in visible" :key="o.value" class="fo__row">
        <BaseRadio v-if="type === 'radio'" :model-value="selected[0] ?? ''" :value="o.value" :name="name" @update:model-value="$emit('toggle', o.value)">
          <slot name="option" :option="o">{{ o.label }}</slot>
        </BaseRadio>
        <BaseCheckbox v-else :model-value="selected.includes(o.value)" @update:model-value="$emit('toggle', o.value)">
          <slot name="option" :option="o">{{ o.label }}</slot> <small v-if="o.count !== undefined">({{ o.count }})</small>
        </BaseCheckbox>
        <slot name="after" :option="o" />
      </div>
      <p v-if="!visible.length" class="fo__empty">Seçenek yok</p>
    </div>
    <button v-if="limit && matching.length > limit" type="button" class="fo__more" @click="showAll = !showAll">{{ showAll ? 'Daha az göster' : `Tümünü göster (${matching.length})` }}</button>
  </div>
</template>

<style scoped>
/* Filtre kutuları turna.com'daki gibi lacivert (form kutuları mor kalır) */
.fo { --c-purple: var(--c-primary); display: flex; flex-direction: column; gap: 14px; }
.fo__search { position: relative; }
.fo__search input { width: 100%; height: 44px; padding: 0 40px 0 12px; border: 1px solid #cacad8; border-radius: 10px; background: #fff; font-size: 14px; color: var(--c-text); outline: none; }
.fo__search input:focus { border-color: var(--c-primary); }
.fo__search .icon { position: absolute; top: 12px; right: 12px; color: var(--c-text-soft); pointer-events: none; }
.fo__list { display: flex; flex-direction: column; gap: 14px; }
.fo__list--scroll { max-height: 280px; overflow-y: auto; padding-right: 4px; }
.fo__row { display: flex; align-items: center; justify-content: space-between; gap: 8px; color: var(--c-text); }
.fo__row small { font-size: 12px; color: var(--c-text-soft); }
.fo__empty { font-size: 13px; color: var(--c-text-muted); }
.fo__more { align-self: flex-start; border: 0; background: none; padding: 0; font-size: 13px; font-weight: 600; color: var(--c-primary); }
</style>
