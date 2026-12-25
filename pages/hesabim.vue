<script setup lang="ts">
// SAYFA (iç içe rota ebeveyni): Hesabım. account layout'u + auth middleware'i tüm alt sayfalara uygulanır.
// Alt sayfalar <NuxtPage /> içinde açılır: profil sekmeleri, seyahatler, yolcular, kartlar, fatura bilgileri, alarmlar, favoriler, yorumlar.
// Şablonda tek kök öğe var (div): sayfa geçişi (<Transition>) tek kök ister.
definePageMeta({ layout: 'account', middleware: 'auth' })
</script>

<template>
  <div class="acc-page">
    <NuxtPage />
  </div>
</template>
