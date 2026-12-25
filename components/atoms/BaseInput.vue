<script setup lang="ts">
// ATOM: Metin kutusu. v-model ile bağlanır; geçersizse kırmızı kenarlık alır.
import type { IconName } from '~/utils/icons'

const model = defineModel<string>({ default: '' })
withDefaults(defineProps<{ id?: string; type?: string; placeholder?: string; invalid?: boolean; icon?: IconName; autocomplete?: string; inputmode?: 'text' | 'numeric' | 'tel' | 'email' | 'search'; maxlength?: number; disabled?: boolean; list?: string; min?: string }>(), {
  id: undefined, type: 'text', placeholder: '', invalid: false, icon: undefined, autocomplete: undefined, inputmode: undefined, maxlength: undefined, disabled: false, list: undefined, min: undefined
})
defineEmits<{ blur: [] }>()
</script>

<template>
  <div class="input" :class="{ 'input--invalid': invalid, 'input--icon': icon }">
    <svg v-if="icon" class="icon input__icon" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path :d="icons[icon]" /></svg>
    <input :id="id" v-model="model" :type="type" :placeholder="placeholder" :autocomplete="autocomplete" :inputmode="inputmode" :maxlength="maxlength" :disabled="disabled" :list="list" :min="min" :aria-invalid="invalid" @blur="$emit('blur')">
  </div>
</template>

<style scoped>
.input { position: relative; }
.input input { width: 100%; height: 48px; border: 1.5px solid var(--c-border); border-radius: var(--radius-sm); padding: 0 14px; background: #fff; font-size: 15px; outline: none; transition: border-color 0.15s, box-shadow 0.15s; }
.input input:focus { border-color: var(--c-purple); box-shadow: 0 0 0 3px var(--c-purple-light); }
.input input:disabled { background: var(--c-bg-soft); }
.input--icon input { padding-left: 42px; }
.input__icon { position: absolute; left: 13px; top: 50%; transform: translateY(-50%); color: var(--c-text-muted); pointer-events: none; }
.input--invalid input { border-color: var(--c-danger); }
.input--invalid input:focus { box-shadow: 0 0 0 3px var(--c-danger-light); }
</style>
