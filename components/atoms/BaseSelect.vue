<script setup lang="ts">
// ATOM: Açılır liste.
const model = defineModel<string>({ default: '' })
withDefaults(defineProps<{ id?: string; options: Array<{ value: string; label: string }>; placeholder?: string; invalid?: boolean }>(), { id: undefined, placeholder: '', invalid: false })
defineEmits<{ blur: [] }>()
</script>

<template>
  <div class="select" :class="{ 'select--invalid': invalid }">
    <select :id="id" v-model="model" :aria-invalid="invalid" @blur="$emit('blur')">
      <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
      <option v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</option>
    </select>
    <svg class="icon select__chev" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path :d="icons.chevronDown" /></svg>
  </div>
</template>

<style scoped>
.select { position: relative; }
.select select { appearance: none; width: 100%; height: 48px; border: 1.5px solid var(--c-border); border-radius: var(--radius-sm); padding: 0 40px 0 14px; background: #fff; font-size: 15px; outline: none; cursor: pointer; }
.select select:focus { border-color: var(--c-purple); box-shadow: 0 0 0 3px var(--c-purple-light); }
.select--invalid select { border-color: var(--c-danger); }
.select__chev { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); pointer-events: none; color: var(--c-text-soft); }
</style>
