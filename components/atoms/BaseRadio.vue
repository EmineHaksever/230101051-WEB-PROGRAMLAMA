<script setup lang="ts">
// ATOM: Seçenek düğmesi (radio).
const model = defineModel<string>({ default: '' })
defineProps<{ value: string; name: string }>()
</script>

<template>
  <label class="radio">
    <input v-model="model" type="radio" :name="name" :value="value">
    <span class="radio__dot" />
    <span><slot /></span>
  </label>
</template>

<style scoped>
.radio { position: relative; display: inline-flex; align-items: center; gap: 8px; cursor: pointer; font-size: 14px; }
.radio input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.radio__dot { width: 20px; height: 20px; border-radius: 50%; border: 1.5px solid #b9b9cc; display: grid; place-items: center; background: #fff; flex-shrink: 0; }
.radio__dot::after { content: ''; width: 10px; height: 10px; border-radius: 50%; background: var(--c-purple); transform: scale(0); transition: transform 0.15s; }
.radio input:checked + .radio__dot { border-color: var(--c-purple); }
.radio input:checked + .radio__dot::after { transform: scale(1); }
.radio input:focus-visible + .radio__dot { box-shadow: 0 0 0 3px var(--c-purple-light); }
</style>
