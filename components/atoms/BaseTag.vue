<script setup lang="ts">
// ATOM: Seçilebilir/kaldırılabilir etiket (aktif filtreler, popüler aramalar).
withDefaults(defineProps<{ removable?: boolean; active?: boolean }>(), { removable: false, active: false })
defineEmits<{ remove: [] }>()
</script>

<template>
  <span class="tag" :class="{ 'tag--active': active }">
    <slot />
    <button v-if="removable" type="button" class="tag__x" aria-label="Kaldır" @click="$emit('remove')"><svg class="icon" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path :d="icons.close" /></svg></button>
  </span>
</template>

<style scoped>
.tag { display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 12px; border: 1px solid var(--c-border); border-radius: 999px; font-size: 13px; background: #fff; }
.tag--active { border-color: var(--c-purple); background: var(--c-purple-light); color: var(--c-purple); font-weight: 600; }
.tag__x { border: 0; background: none; padding: 0; display: grid; color: inherit; }
</style>
