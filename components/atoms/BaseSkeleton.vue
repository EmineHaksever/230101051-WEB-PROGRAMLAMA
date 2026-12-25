<script setup lang="ts">
// ATOM: Yükleme iskeleti (içerik gelene kadar gri, parlayan kutu).
withDefaults(defineProps<{ width?: string; height?: string; radius?: string }>(), { width: '100%', height: '16px', radius: '8px' })
</script>

<template>
  <span class="skeleton" :style="{ width, height, borderRadius: radius }" aria-hidden="true" />
</template>

<style scoped>
.skeleton { display: block; background: linear-gradient(90deg, #ececf3 25%, #f6f6fa 50%, #ececf3 75%); background-size: 200% 100%; animation: shine 1.2s ease-in-out infinite; }
@keyframes shine { to { background-position: -200% 0; } }
</style>
