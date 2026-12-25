<script setup lang="ts">
// ATOM: Küçük durum etiketi (indirim, son koltuk, onaylandı ...).
withDefaults(defineProps<{ tone?: 'primary' | 'success' | 'warning' | 'danger' | 'purple' | 'neutral' }>(), { tone: 'primary' })
</script>

<template>
  <span class="badge" :class="`badge--${tone}`"><slot /></span>
</template>

<style scoped>
.badge { display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.badge--primary { background: var(--c-primary-light); color: var(--c-primary); }
.badge--success { background: var(--c-success-light); color: var(--c-success); }
.badge--warning { background: var(--c-warning-light); color: #a26500; }
.badge--danger { background: var(--c-danger-light); color: var(--c-danger); }
.badge--purple { background: var(--c-purple-light); color: var(--c-purple); }
.badge--neutral { background: var(--c-bg-soft); color: var(--c-text-soft); }
</style>
