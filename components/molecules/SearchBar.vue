<script setup lang="ts">
// MOLEKÜL: Arama kutusu + düğme. Yazılan metni ve önerileri dışarı bildirir; API'ye kendisi gitmez.
import type { SearchSuggestion } from '~/types'

const model = defineModel<string>({ default: '' })
withDefaults(defineProps<{ suggestions?: SearchSuggestion[]; placeholder?: string; compact?: boolean }>(), { suggestions: () => [], placeholder: 'Şehir, otel, havayolu ya da rota ara', compact: false })
const emit = defineEmits<{ search: [q: string]; pick: [s: SearchSuggestion] }>()
const focused = ref(false)
const kindIcon = { product: 'tag', category: 'filter', brand: 'shield', city: 'pin' } as const

function submit(): void {
  focused.value = false
  emit('search', model.value.trim())
}
function pick(s: SearchSuggestion): void {
  focused.value = false
  emit('pick', s)
}
function onBlur(): void {
  // Öneriye tıklanabilsin diye kapanmayı kısa süre geciktir
  setTimeout(() => { focused.value = false }, 150)
}
</script>

<template>
  <form class="sb" :class="{ 'sb--compact': compact }" role="search" @submit.prevent="submit">
    <label class="sr-only" for="site-search">Ara</label>
    <BaseIcon name="search" :size="20" class="sb__icon" />
    <input id="site-search" v-model="model" type="search" :placeholder="placeholder" autocomplete="off" @focus="focused = true" @blur="onBlur">
    <BaseButton type="submit" :size="compact ? 'sm' : 'md'" variant="purple">Ara</BaseButton>
    <ul v-if="focused && suggestions.length" class="sb__list" role="listbox">
      <li v-for="s in suggestions" :key="`${s.kind}-${s.to}`">
        <button type="button" class="sb__item" @mousedown.prevent="pick(s)">
          <BaseIcon :name="kindIcon[s.kind]" :size="18" />
          <span><strong>{{ s.label }}</strong><small v-if="s.sublabel">{{ s.sublabel }}</small></span>
        </button>
      </li>
    </ul>
  </form>
</template>

<style scoped>
.sb { position: relative; display: flex; align-items: center; gap: 8px; background: #fff; border: 1.5px solid var(--c-border); border-radius: var(--radius); padding: 5px 5px 5px 42px; }
.sb:focus-within { border-color: var(--c-purple); }
.sb input { flex: 1; min-width: 0; border: 0; outline: none; height: 40px; font-size: 15px; background: transparent; }
.sb__icon { position: absolute; left: 13px; color: var(--c-text-muted); }
.sb--compact input { height: 32px; font-size: 14px; }
.sb__list { position: absolute; top: calc(100% + 6px); left: 0; right: 0; background: #fff; border-radius: var(--radius); box-shadow: var(--shadow-lg); padding: 6px; z-index: 40; }
.sb__item { display: flex; align-items: center; gap: 12px; width: 100%; border: 0; background: none; padding: 10px; border-radius: var(--radius-sm); text-align: left; color: var(--c-text-soft); }
.sb__item:hover { background: var(--c-bg-soft); }
.sb__item span { display: flex; flex-direction: column; color: var(--c-text); }
.sb__item small { color: var(--c-text-muted); font-size: 12px; }
</style>
