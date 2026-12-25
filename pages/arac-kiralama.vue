<script setup lang="ts">
// SAYFA: Araç Kiralama tanıtım sayfası (SSR). Düzen VerticalLanding organizmasındadır; sayfa veriyi çeker ve başlıkları verir.
const { data, brands, pending, error, refresh } = await useLandingData('car')
useSeoPage({
  title: 'Araç kiralama',
  description: 'Kiralık araç firmalarını karşılaştırın, alış ve bırakış yerini seçin. Ders projesi olarak hazırlanmış Turna arayüz klonu.',
  photo: 17612417
})
</script>

<template>
  <VerticalLanding type="car" :title="'Ucuz Araç Kiralama\nFırsatları'" crumb="Araç Kiralama" :data="data" :brands="brands" :pending="pending" :error="error ? apiErrorMessage(error) : ''" @retry="refresh()" />
</template>
