<script setup lang="ts">
// ATOM: Yıldız puanı (0-5). interactive ise tıklanarak puan seçilir (yorum formu).
const props = withDefaults(defineProps<{ value: number; size?: number; interactive?: boolean }>(), { size: 16, interactive: false })
const emit = defineEmits<{ select: [rating: number] }>()
const stars = computed(() =>
  [1, 2, 3, 4, 5].map((i) => (props.value >= i ? 'star' : props.value >= i - 0.5 ? 'starHalf' : 'starOutline'))
)
</script>

<template>
  <span class="rating" :aria-label="`5 üzerinden ${value} puan`" role="img">
    <template v-if="interactive">
      <button v-for="(s, i) in stars" :key="i" type="button" class="rating__btn" :aria-label="`${i + 1} yıldız`" @click="emit('select', i + 1)">
        <svg class="icon" :width="size" :height="size" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path :d="icons[s]" /></svg>
      </button>
    </template>
    <svg v-for="(s, i) in stars" v-else :key="i" class="icon" :width="size" :height="size" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path :d="icons[s]" /></svg>
  </span>
</template>

<style scoped>
.rating { display: inline-flex; color: #f5a623; }
.rating__btn { border: 0; background: none; padding: 2px; color: inherit; }
</style>
