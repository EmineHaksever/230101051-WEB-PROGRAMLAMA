<script setup lang="ts">
// SAYFA: Hakkımızda (SSG — derleme anında HTML'e dönüşür). Metinler bu ders projesi için yazılmıştır.
definePageMeta({ sideRail: true })
useSeoPage({ title: 'Hakkımızda', description: 'Turna Klon, uçak, otel, otobüs, araç ve feribot aramayı tek sayfada toplayan bir ders projesidir.', photo: 2166553, type: 'article' })
const values = [
  { icon: 'search', title: 'Tek aramada her şey', text: 'Uçak, otel, otobüs, araç kiralama ve feribot aynı arama kutusundan.' },
  { icon: 'tag', title: 'Şeffaf fiyat', text: 'Hizmet bedeli ve ek hizmetler ödeme adımına gelmeden görünür.' },
  { icon: 'points', title: 'Puan kazan', text: 'Üyeler her rezervasyonda puan biriktirir (demo).' },
  { icon: 'phone', title: 'Her ekranda', text: 'Telefon, tablet ve masaüstü için ayrı düzenler.' }
] as const
</script>

<template>
  <InfoPageShell title="Hakkımızda" path="/hakkimizda" lead="Turna Klon, seyahat planlamayı tek bir arama kutusuna sığdırmayı amaçlayan bir arayüz çalışmasıdır.">
    <BaseImage :photo="2166553" alt="Uçak penceresinden bulutlar" :width="1200" ratio="21 / 9" eager class="ab__img" />
    <h2>Bu proje nedir?</h2>
    <p>Bu site, bir üniversite dersi için hazırlanmış bir klon çalışmasıdır. Amaç, gerçek bir çevrim içi seyahat sitesinin sayfa yapısını Nuxt 3, Vue 3 ve Atomic Design ilkeleriyle yeniden kurmaktır. Satış yapılmaz, ödeme alınmaz ve rezervasyonlar gerçek değildir.</p>
    <h2>Neler yapabilirsiniz?</h2>
    <p>Uçuş, otel, otobüs, araç ve feribot ürünlerini filtreleyip sıralayabilir, sepete ekleyebilir ve kart bilgisi girmeden ödeme adımlarını deneyebilirsiniz. Üye olursanız seyahatleriniz, adresleriniz, favorileriniz ve yorumlarınız hesabınızda saklanır.</p>
    <div class="ab__values">
      <div v-for="v in values" :key="v.title">
        <BaseIcon :name="v.icon" :size="28" />
        <strong>{{ v.title }}</strong>
        <span>{{ v.text }}</span>
      </div>
    </div>
    <h2>Görseller ve içerik</h2>
    <p>Fotoğraflar Pexels'ten alınmıştır. Ürünler, fiyatlar, kampanyalar ve yorumlar örnek veridir. Bu site resmi Turna sitesi değildir ve onunla bir bağlantısı yoktur.</p>
  </InfoPageShell>
</template>

<style scoped>
.ab__img { border-radius: var(--radius); overflow: hidden; margin: 6px 0 10px; }
.ab__values { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin: 18px 0; }
.ab__values div { display: grid; gap: 4px; padding: 16px; border-radius: var(--radius); background: var(--c-bg-soft); }
.ab__values svg { color: var(--c-primary); }
.ab__values span { color: var(--c-text-soft); font-size: 14px; line-height: 1.5; }
@media (max-width: 575px) { .ab__values { grid-template-columns: 1fr; } }
</style>
