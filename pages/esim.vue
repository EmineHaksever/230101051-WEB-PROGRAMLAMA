<script setup lang="ts">
// SAYFA: eSIM (SSG). Sol ikon şeridindeki eSIM bağlantısının bilgi sayfası. Bu projede eSIM paketi satılmaz; metinler proje için yazılmıştır.
definePageMeta({ sideRail: true })
useSeoPage({ title: 'eSIM', description: 'eSIM nedir, yurt dışı seyahatinde nasıl kurulur ve nelere dikkat edilir?', type: 'article' })
const steps = [
  { icon: 'phoneMobile', title: 'Uyumluluğa bakın', text: 'Telefonunuzun eSIM desteklediğini ve operatör kilidi olmadığını ayarlardan kontrol edin.' },
  { icon: 'qr', title: 'Profili yükleyin', text: 'Sağlayıcının verdiği QR kodu, internete bağlıyken telefonunuza okutun.' },
  { icon: 'plane', title: 'Varınca açın', text: 'Ülkeye indiğinizde eSIM hattını seçip o hat için veri dolaşımını açın.' }
] as const
</script>

<template>
  <InfoPageShell title="eSIM" path="/esim" lead="Fiziksel kart takmadan, yurt dışında mobil internete bağlanmanın yolu.">
    <h2>eSIM nedir?</h2>
    <p>eSIM, telefonun içinde hazır bulunan dijital bir SIM'dir. Hat bilgisi karta değil yazılıma yüklenir; böylece kendi numaranızı çıkarmadan ikinci bir hat ekleyebilirsiniz.</p>
    <h2>Nasıl kurulur?</h2>
    <div class="es__steps">
      <div v-for="s in steps" :key="s.title">
        <BaseIcon :name="s.icon" :size="28" />
        <strong>{{ s.title }}</strong>
        <span>{{ s.text }}</span>
      </div>
    </div>
    <h2>Nelere dikkat etmeli?</h2>
    <p>Kurulumu yola çıkmadan önce yapın ve paketin gideceğiniz ülkede geçerli olduğundan emin olun. Yüklü profili silerseniz aynı kodu yeniden kullanamayabilirsiniz.</p>
    <p>Bu site bir ders projesidir; eSIM paketi satılmaz.</p>
  </InfoPageShell>
</template>

<style scoped>
.es__steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin: 18px 0; }
.es__steps div { display: grid; align-content: start; gap: 4px; padding: 16px; border-radius: var(--radius); background: var(--c-bg-soft); }
.es__steps svg { color: var(--c-primary); }
.es__steps span { color: var(--c-text-soft); font-size: 14px; line-height: 1.5; }
@media (max-width: 767px) { .es__steps { grid-template-columns: 1fr; } }
</style>
