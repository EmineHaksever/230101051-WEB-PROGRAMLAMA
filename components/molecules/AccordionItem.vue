<script setup lang="ts">
// MOLEKÜL: Açılır kapanır soru-cevap satırı (SSS).
defineProps<{ title: string }>()
const open = ref(false)
const id = useId()
</script>

<template>
  <div class="ai" :class="{ 'ai--open': open }">
    <button type="button" class="ai__head" :aria-expanded="open" :aria-controls="id" @click="open = !open">
      <span>{{ title }}</span><BaseIcon :name="open ? 'chevronUp' : 'chevronDown'" :size="24" />
    </button>
    <div v-show="open" :id="id" class="ai__body"><slot /></div>
  </div>
</template>

<style scoped>
/* turna.com SSS satırı: 24px dikey boşluk, 18px/600 başlık, altta 1px çizgi, sağda ok */
.ai { border-bottom: 1px solid #e9e9ea; }
.ai:last-child { border-bottom: 0; }
.ai__head { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 24px; padding: 24px 0; border: 0; background: none; text-align: left; font-weight: 600; font-size: 18px; line-height: 24px; color: var(--c-text); }
.ai__head .icon { color: var(--c-text); flex-shrink: 0; }
.ai__body { padding: 0 0 24px; font-size: 16px; color: var(--c-text-soft); line-height: 1.6; }
</style>
