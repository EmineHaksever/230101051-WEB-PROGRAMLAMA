<script setup lang="ts">
// ATOM: Çok satırlı metin kutusu.
const model = defineModel<string>({ default: '' })
withDefaults(defineProps<{ id?: string; placeholder?: string; rows?: number; invalid?: boolean; maxlength?: number }>(), { id: undefined, placeholder: '', rows: 4, invalid: false, maxlength: undefined })
defineEmits<{ blur: [] }>()
</script>

<template>
  <textarea :id="id" v-model="model" class="ta" :class="{ 'ta--invalid': invalid }" :placeholder="placeholder" :rows="rows" :maxlength="maxlength" :aria-invalid="invalid" @blur="$emit('blur')" />
</template>

<style scoped>
.ta { width: 100%; border: 1.5px solid var(--c-border); border-radius: var(--radius-sm); padding: 12px 14px; resize: vertical; outline: none; font-size: 15px; }
.ta:focus { border-color: var(--c-purple); box-shadow: 0 0 0 3px var(--c-purple-light); }
.ta--invalid { border-color: var(--c-danger); }
</style>
