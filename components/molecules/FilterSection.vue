<script setup lang="ts">
// MOLEKÜL: Sol filtre sütununda başlıklı, açılır kapanır grup. Tüm listeleme sayfaları kullanır; içerik slot ile verilir.
const props = withDefaults(defineProps<{ title: string; defaultOpen?: boolean }>(), { defaultOpen: true })
const open = ref(props.defaultOpen)
</script>

<template>
  <fieldset class="fsec">
    <legend><button type="button" class="fsec__head" :aria-expanded="open" @click="open = !open">{{ title }}<BaseIcon :name="open ? 'chevronUp' : 'chevronDown'" :size="20" /></button></legend>
    <div v-show="open" class="fsec__body"><slot /></div>
  </fieldset>
</template>

<style scoped>
.fsec { min-width: 0; margin: 0; padding: 0 0 16px; border: 0; border-bottom: 1px solid #e5e7eb; }
.fsec + .fsec { margin-top: 16px; }
.fsec:last-child { border-bottom: 0; padding-bottom: 0; }
.fsec legend { width: 100%; padding: 0; }
.fsec__head { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 8px; border: 0; background: none; padding: 0; font-size: 16px; line-height: 24px; font-weight: 600; color: var(--c-text); text-align: left; }
.fsec__head .icon { color: var(--c-text-soft); }
.fsec__body { margin-top: 14px; }
</style>
