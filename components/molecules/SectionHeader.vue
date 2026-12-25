<script setup lang="ts">
// MOLEKÜL: Bölüm başlığı. Solda başlık ve isteğe bağlı alt başlık, sağda "Tümünü gör" bağlantısı.
withDefaults(defineProps<{ title: string; subtitle?: string; linkText?: string; to?: string }>(), { subtitle: '', linkText: 'Tümünü Gör', to: '' })
</script>

<template>
  <div class="sh">
    <div>
      <h2 class="sh__title">{{ title }}</h2>
      <p v-if="subtitle" class="sh__sub">{{ subtitle }}</p>
    </div>
    <NuxtLink v-if="to" :to="to" class="sh__link">{{ linkText }}</NuxtLink>
  </div>
</template>

<style scoped>
/* turna.com: başlık 29px/600, alt başlık 14px, "Tümünü gör" 16px/500 lacivert; içerikle arası 24px */
.sh { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 24px; }
.sh__title { font-size: 29px; line-height: 32px; font-weight: 600; color: var(--c-text); }
.sh__sub { color: var(--c-text-soft); font-size: 14px; line-height: 20px; margin-top: 4px; }
.sh__link { font-size: 16px; line-height: 21px; font-weight: 500; color: var(--c-primary); white-space: nowrap; margin-top: 5px; }
.sh__link:hover { text-decoration: underline; }
@media (max-width: 767px) { .sh { margin-bottom: 16px; } .sh__title { font-size: 22px; line-height: 28px; } .sh__link { font-size: 14px; margin-top: 4px; } }
</style>
