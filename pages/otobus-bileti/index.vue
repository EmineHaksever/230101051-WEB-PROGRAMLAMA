<script setup lang="ts">
// SAYFA: Otobüs Bileti tanıtım sayfası (SSR). Düzen VerticalLanding organizmasındadır; sayfa veriyi çeker ve başlıkları verir.
const { data, brands, pending, error, refresh } = await useLandingData('bus')
useSeoPage({
  title: 'Otobüs bileti',
  description: 'Otobüs firmalarının seferlerini karşılaştırın, uygun otobüs biletini bulun. Ders projesi olarak hazırlanmış Turna arayüz klonu.',
  photo: 40919466
})
</script>

<template>
  <VerticalLanding type="bus" :title="'Ucuz Otobüs Bileti\nFırsatları'" crumb="Otobüs Bileti" :data="data" :brands="brands" :pending="pending" :error="error ? apiErrorMessage(error) : ''" @retry="refresh()" />
</template>
