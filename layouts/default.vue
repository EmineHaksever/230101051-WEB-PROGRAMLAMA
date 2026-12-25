<script setup lang="ts">
// ŞABLON (default): üst menü + içerik + alt bilgi. Alışveriş ve bilgi sayfalarının çoğu bunu kullanır.
// Sayfa `definePageMeta({ sideRail: true })` derse turna.com'daki gibi solda 72px'lik ikon şeridi (SideRail) çıkar
// ve içerik ile alt bilgi şeridin sağında kalır (Kart Puan, Kampanyalar, Yardım, SSS).
const route = useRoute()
const rail = computed(() => route.meta.sideRail === true)
</script>

<template>
  <div class="ly" :class="{ 'ly--rail': rail }">
    <AppHeader />
    <SideRail v-if="rail" />
    <main id="icerik" class="ly__main"><slot /></main>
    <AppFooter />
  </div>
</template>

<style scoped>
.ly { min-height: 100vh; display: flex; flex-direction: column; }
.ly__main { flex: 1; }
@media (min-width: 768px) {
  .ly--rail .ly__main, .ly--rail :deep(.ft) { margin-left: 72px; }
}
</style>
