<script setup lang="ts">
// MOLEKÜL: Etiket + form öğesi (slot) + hata ya da ipucu metni.
withDefaults(defineProps<{ label: string; for: string; error?: string; hint?: string; required?: boolean }>(), { error: '', hint: '', required: false })
</script>

<template>
  <div class="field">
    <BaseLabel :for="$props.for" :required="required">{{ label }}</BaseLabel>
    <slot />
    <p v-if="error" class="field__error" role="alert"><BaseIcon name="alert" :size="14" />{{ error }}</p>
    <p v-else-if="hint" class="field__hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.field { display: flex; flex-direction: column; }
.field__error { display: flex; align-items: center; gap: 4px; margin-top: 6px; font-size: 12.5px; color: var(--c-danger); }
.field__hint { margin-top: 6px; font-size: 12.5px; color: var(--c-text-muted); }
</style>
