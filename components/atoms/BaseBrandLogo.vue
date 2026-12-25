<script setup lang="ts">
defineProps<{ slug: string }>()
const failed = ref('')
</script>

<template>
  <img v-if="hasBrandLogo(slug) && failed !== slug" :key="slug" :src="'/brands/' + slug + '.png'" alt="" @error="failed = slug" />
  <slot v-else />
</template>

<style scoped>
img { width: 100%; height: 100%; object-fit: contain; min-width: 0; min-height: 0; }
</style>
