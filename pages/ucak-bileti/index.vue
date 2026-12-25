<script setup lang="ts">
// SAYFA: Uçak Bileti tanıtım sayfası (SSR). Düzen VerticalLanding organizmasındadır; sayfa veriyi çeker ve başlıkları verir.
const { data, brands, pending, error, refresh } = await useLandingData('flight')
useSeoPage({
  title: 'Ucuz uçak bileti',
  description: 'Yurt içi ve yurt dışı uçuşları karşılaştırın, en uygun uçak biletini bulun. Ders projesi olarak hazırlanmış Turna arayüz klonu.',
  photo: 9129698
})
</script>

<template>
  <VerticalLanding type="flight" :title="'Ucuz Uçak Bileti\nFırsatları'" crumb="Uçak Bileti" :data="data" :brands="brands" :pending="pending" :error="error ? apiErrorMessage(error) : ''" @retry="refresh()" />
</template>
