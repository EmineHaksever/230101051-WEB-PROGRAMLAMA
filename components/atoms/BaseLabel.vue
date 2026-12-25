<script setup lang="ts">
// ATOM: Form alanı etiketi; zorunlu alanlarda yıldız gösterir.
withDefaults(defineProps<{ for?: string; required?: boolean }>(), { for: undefined, required: false })
</script>

<template>
  <label class="label" :for="$props.for"><slot /><span v-if="required" class="label__req" aria-hidden="true">*</span></label>
</template>

<style scoped>
.label { display: block; font-size: 13px; font-weight: 600; color: var(--c-text-soft); margin-bottom: 6px; }
.label__req { color: var(--c-danger); margin-left: 2px; }
</style>
