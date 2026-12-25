<script setup lang="ts">
</script>

<template>
  <section id="uygulama" class="ad">
    <div class="ad__text">
      <BaseLogo plain :width="176" />
      <h2>Uygulamayı indirin, fırsatlara<br><span class="ad__mark">seyahat<svg viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true"><path d="M2 8 Q30 2 60 6 T118 5" fill="none" stroke="#f5b82e" stroke-width="3.5" stroke-linecap="round" /></svg></span> edin.</h2>
      <p>Avantajları yakalamak için QR kodu okutarak uygulamayı indirebilirsiniz. (Demo bandıdır, bağlantı içermez.)</p>
    </div>
    <div class="ad__phones" aria-hidden="true">
      <img src="/images/turna/banners/app-device.png" width="276" height="250" alt="" loading="lazy" />
    </div>
  </section>
</template>

<style scoped>
.ad { position: relative; display: flex; justify-content: space-between; align-items: center; height: 400px; padding: 0 56px; border-radius: 10px; background: linear-gradient(#f0f0f7 0%, #f2f2f9 52%, #e1e1ef 100%); overflow: hidden; }
.ad__text { display: flex; flex-direction: column; gap: 24px; max-width: 712px; }
.ad h2 { font-size: 36px; line-height: 48px; font-weight: 600; color: var(--c-text); }
.ad__mark { position: relative; display: inline-block; }
.ad__mark svg { position: absolute; left: 8px; bottom: -9px; width: 136px; height: 9px; }
.ad p { color: var(--c-text-soft); font-size: 18px; line-height: 28px; max-width: 556px; }
.ad__phones { display: block; align-self: flex-end; flex-shrink: 0; line-height: 0; } /* turna.com: telefon görseli bandın altına oturur */
/* turna.com 1280px üstünde telefon görseli 375x340 */
@media (min-width: 1280px) { .ad__phones img { width: 375px; height: 340px; } }
@media (max-width: 1023px) { .ad { padding: 0 32px; } .ad__phones { transform: scale(0.8); transform-origin: bottom right; } }
@media (max-width: 767px) {
  .ad { height: auto; padding: 28px 20px; }
  .ad__phones { display: none; }
  .ad h2 { font-size: 24px; line-height: 34px; }
  .ad p { font-size: 15px; line-height: 22px; }
}
</style>
