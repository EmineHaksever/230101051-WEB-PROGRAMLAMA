<script setup lang="ts">
// SAYFA: Feribot Bileti tanıtım sayfası (SSR). Düzen VerticalLanding organizmasındadır; sayfa veriyi çeker ve başlıkları verir.
const { data, brands, pending, error, refresh } = await useLandingData('ferry')
useSeoPage({
  title: 'Feribot bileti',
  description: 'Yunan adaları ve yurt içi feribot seferlerini karşılaştırın. Ders projesi olarak hazırlanmış Turna arayüz klonu.',
  photo: 18175885
})
</script>

<template>
  <VerticalLanding type="ferry" :title="'Ucuz Feribot Bileti\nFırsatları'" crumb="Feribot Bileti" :data="data" :brands="brands" :pending="pending" :error="error ? apiErrorMessage(error) : ''" @retry="refresh()" />
</template>
