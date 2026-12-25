<script setup lang="ts">
// ORGANİZMA: "Ayrıcalıklarımız". Sayfa genişliğinde gri bant üzerinde üç beyaz kart.

const items: Array<{ icon: string; title: string; text: string; to: string }> = [
  { icon: 'turna-puan', title: 'Turna Puan', text: 'Üye olarak yaptığınız rezervasyonlardan puan kazanın, sonraki seyahatinizde kullanın.', to: '/hesabim' },
  { icon: 'online-cancel', title: 'Online İptal ve Değişiklik', text: 'Rezervasyonunuzu kimseyi aramadan, birkaç adımda online iptal edin.', to: '/rezervasyon-kontrol' },
  { icon: 'online-support', title: '7/24 Canlı Destek', text: 'Sık sorulan sorular ve iletişim formuyla yardıma her an ulaşın.', to: '/iletisim' }
]
</script>

<template>
  <section class="pv">
    <div class="container">
      <SectionHeader title="Ayrıcalıklarımız" link-text="Tümünü gör" to="/sss" />
      <div class="pv__grid">
        <NuxtLink v-for="i in items" :key="i.title" :to="i.to" class="pv__item"><FeatureItem :icon="i.icon" :title="i.title" :text="i.text" /></NuxtLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* turna.com: tam genişlikte #f5f5f9 bant, üstte ve altta 72px; 24px arayla üç beyaz kart */
.pv { background: var(--c-bg-soft); padding: var(--section-gap) 0; }
.pv__grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.pv__item { display: block; border-radius: 10px; transition: box-shadow 0.15s; }
.pv__item:hover { box-shadow: 0 6px 20px rgba(29, 30, 32, 0.08); }
@media (max-width: 767px) {
  .pv__grid {
    display: flex;
    gap: 12px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: 16px;
    scrollbar-width: none;
    margin-inline: -16px;
    padding-inline: 16px;
  }
  .pv__grid::-webkit-scrollbar { display: none; }
  .pv__item { flex: 0 0 72%; min-width: 0; scroll-snap-align: start; }
}
</style>
