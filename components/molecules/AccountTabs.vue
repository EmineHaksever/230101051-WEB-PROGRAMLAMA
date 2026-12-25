<script setup lang="ts">
// MOLEKÜL: Profil sayfalarının başlık kartı ve sekmeleri (Profil / Puan Detayı / Davetiye Gönder). Her sekme ayrı bir
// alt rotadır; adresi paylaşılabilir ve geri tuşu çalışır.
const tabs = [
  { label: 'Profil', to: '/hesabim' },
  { label: 'Puan Detayı', to: '/hesabim/puan-detaylari' },
  { label: 'Davetiye Gönder', to: '/hesabim/davetiye' }
]
</script>

<template>
  <header class="acc__head">
    <h1>Profilim</h1>
    <nav class="acc__tabs" aria-label="Profil sekmeleri">
      <NuxtLink v-for="t in tabs" :key="t.to" :to="t.to" exact-active-class="on">{{ t.label }}</NuxtLink>
    </nav>
  </header>
</template>
