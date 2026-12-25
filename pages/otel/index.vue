<script setup lang="ts">
// SAYFA: Otel Rezervasyonu tanıtım sayfası (SSR). Düzen VerticalLanding organizmasındadır; sayfa veriyi çeker ve başlıkları verir.
const { data, brands, pending, error, refresh } = await useLandingData('hotel')
useSeoPage({
  title: 'Otel rezervasyonu',
  description: 'Şehir, bölge ya da otel adına göre otel arayın, fiyatları karşılaştırın. Ders projesi olarak hazırlanmış Turna arayüz klonu.',
  photo: 16574324
})
</script>

<template>
  <VerticalLanding type="hotel" :title="'Otel Rezervasyonu\nFırsatları'" crumb="Otel Rezervasyonu" :data="data" :brands="brands" :pending="pending" :error="error ? apiErrorMessage(error) : ''" @retry="refresh()" />
</template>
