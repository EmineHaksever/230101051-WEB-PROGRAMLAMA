<script setup lang="ts">
// ŞABLON (auth): giriş, üye ol ve şifre sıfırlama. Sade üst şerit, solda tanıtım görseli, sağda form kartı.
</script>

<template>
  <div class="la">
    <header class="la__top container"><BaseLogo /><NuxtLink to="/" class="la__back"><BaseIcon name="arrowLeft" :size="18" />Alışverişe dön</NuxtLink></header>
    <main class="la__main container">
      <section class="la__promo" aria-hidden="true">
        <BaseImage :photo="2166553" alt="" :width="900" ratio="auto" class="la__img" />
        <div class="la__promo-text">
          <h2>Seyahatin tek sepette</h2>
          <ul>
            <li><BaseIcon name="checkCircle" :size="20" />Uçak, otel, otobüs, araç ve feribot</li>
            <li><BaseIcon name="checkCircle" :size="20" />Seyahatlerini tek hesaptan yönet</li>
            <li><BaseIcon name="checkCircle" :size="20" />Üyelere özel indirim kodları</li>
          </ul>
        </div>
      </section>
      <section class="la__card"><slot /></section>
    </main>
    <p class="la__note">Bu site bir ders projesidir, resmi Turna sitesi değildir.</p>
  </div>
</template>

<style scoped>
.la { min-height: 100vh; background: var(--c-bg-soft); display: flex; flex-direction: column; }
.la__top { display: flex; justify-content: space-between; align-items: center; height: 76px; }
.la__back { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; font-size: 14px; color: var(--c-primary); }
.la__main { flex: 1; display: grid; grid-template-columns: 1fr 460px; gap: 32px; align-items: center; padding-bottom: 32px; }
.la__promo { position: relative; border-radius: var(--radius-lg); overflow: hidden; height: 560px; }
.la__img { position: absolute; inset: 0; height: 100%; }
.la__promo::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 30%, rgba(12, 10, 125, 0.88)); }
.la__promo-text { position: absolute; left: 32px; right: 32px; bottom: 32px; z-index: 1; color: #fff; }
.la__promo-text h2 { font-size: 30px; margin-bottom: 14px; }
.la__promo-text ul { display: flex; flex-direction: column; gap: 8px; }
.la__promo-text li { display: flex; align-items: center; gap: 8px; }
.la__card { background: #fff; border-radius: var(--radius-lg); box-shadow: var(--shadow); padding: 32px; }
.la__note { text-align: center; font-size: 12.5px; color: var(--c-text-muted); padding: 16px; }
@media (max-width: 991px) { .la__main { grid-template-columns: 1fr; max-width: 520px; } .la__promo { display: none; } }
@media (max-width: 575px) { .la__card { padding: 22px; } }
</style>
