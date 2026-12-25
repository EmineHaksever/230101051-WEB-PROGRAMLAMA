<script setup lang="ts">
// MOLEKÜL: Ayrıcalık kartı. Renkli daire içinde ikon, başlık ve kısa açıklama.

defineProps<{ icon: string; title: string; text: string }>()
</script>

<template>
  <div class="fi">
    <img :src="'/images/turna/icons/' + icon + '.svg'" width="72" height="72" alt="" />
    <div class="fi__text">
      <h3>{{ title }}</h3>
      <p>{{ text }}</p>
    </div>
  </div>
</template>

<style scoped>
/* turna.com "Ayrıcalıklarımız" kartı: 24px iç boşluk, 72px görsel, 18px başlık, 16px gri metin */
.fi { background: #fff; border-radius: 10px; padding: 24px; display: flex; flex-direction: column; gap: 12px; height: 100%; min-height: 231px; }
.fi__text { display: flex; flex-direction: column; gap: 8px; }
.fi h3 { font-size: 18px; line-height: 28px; font-weight: 600; color: var(--c-text); }
.fi p { font-size: 16px; line-height: 21px; color: var(--c-text-soft); }
</style>
