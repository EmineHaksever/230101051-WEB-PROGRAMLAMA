<script setup lang="ts">
// ATOM: SVG ikon. Material Design Icons yolunu ada göre çizer; renk currentColor'dan gelir.
import type { IconName } from '~/utils/icons'

const props = withDefaults(defineProps<{ name: IconName | string; size?: number; label?: string }>(), { size: 24, label: '' })
const path = computed(() => (isIconName(props.name) ? icons[props.name] : icons.info))
</script>

<template>
  <svg class="icon" :width="size" :height="size" viewBox="0 0 24 24" fill="currentColor" :role="label ? 'img' : undefined" :aria-label="label || undefined" :aria-hidden="label ? undefined : 'true'">
    <path :d="path" />
  </svg>
</template>
