<script setup lang="ts">
// ATOM: Baş harflerden oluşan kullanıcı simgesi.
withDefaults(defineProps<{ initials: string; size?: number }>(), { size: 36 })
</script>

<template>
  <span class="avatar" :style="{ width: `${size}px`, height: `${size}px`, fontSize: `${size * 0.4}px` }">{{ initials || '?' }}</span>
</template>

<style scoped>
.avatar { display: inline-grid; place-items: center; border-radius: 50%; background: var(--c-purple); color: #fff; font-weight: 700; flex-shrink: 0; }
</style>
