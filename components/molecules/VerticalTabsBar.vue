<script setup lang="ts">
defineProps<{ labels: string[]; active: number }>()
defineEmits<{ select: [index: number] }>()
</script>

<template>
  <div class="tabs">
    <button v-for="(label, index) in labels" :key="label" type="button"
      :aria-pressed="active === index" @click="$emit('select', index)">{{ label }}</button>
  </div>
</template>

<style scoped>
.tabs { display: flex; gap: 8px; overflow-x: auto; scrollbar-width: none; margin-bottom: 24px; }
button { flex: none; height: 36px; padding: 0 12px; border: 1px solid transparent; border-radius: 10px; background: transparent; color: #1d1e20; font-size: 16px; line-height: 24px; font-weight: 400; }
button[aria-pressed="true"] { background: #f2f2f9; border-color: #01007f; color: #01007f; }
button:hover { color: #01007f; }
</style>
