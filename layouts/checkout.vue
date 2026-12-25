<script setup lang="ts">
// ŞABLON (checkout): rezervasyon adımları (turna.com düzeni). Üstte CheckoutHeader (logo, adımlar, TRY/Puan/kullanıcı),
// gri zeminde sayfa içeriği. Sayfalar sağ sütunu (ReservationAside) ve alttaki toplam çubuğunu kendisi koyar.
</script>

<template>
  <div class="lc">
    <CheckoutHeader />
    <main class="container lc__main"><slot /></main>
    <p class="lc__note">Bu site bir ders projesidir, resmi Turna sitesi değildir. Gerçek ödeme alınmaz.</p>
  </div>
</template>

<style scoped>
.lc { min-height: 100vh; background: var(--c-bg-soft); padding-bottom: 80px; }
.lc__main { padding-top: 32px; padding-bottom: 40px; }
.lc__note { text-align: center; font-size: 12.5px; color: var(--c-text-muted); padding: 0 16px 24px; }
</style>
