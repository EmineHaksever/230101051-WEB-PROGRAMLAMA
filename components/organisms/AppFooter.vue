<script setup lang="ts">
// ORGANİZMA: Alt bilgi. Turna'daki düzen: logo ve sosyal medya, 8 bağlantı sütunu (4x2), uygulama kutusu,
// 7/24 destek kutusu, doğrulamalı e-bülten formu ve en altta "resmi Turna sitesi değildir" notu (görsel kaynakları dahil).
import type { FooterColumn } from '~/types'
import type { IconName } from '~/utils/icons'

const s = (q: string, type: string): string => `/arama?q=${encodeURIComponent(q)}&type=${type}`
const columns: FooterColumn[] = [
  { title: 'Uçak Bileti', links: [
    { label: 'Yurt İçi Uçak Bileti', to: '/kategori/yurt-ici-ucuslar' }, { label: 'Yurt Dışı Uçak Bileti', to: '/kategori/yurt-disi-ucuslar' },
    { label: 'İstanbul - Antalya', to: s('İstanbul Antalya', 'flight') }, { label: 'İstanbul - İzmir', to: s('İstanbul İzmir', 'flight') },
    { label: 'Uçak Firmaları', to: '/kategori/ucak-bileti' }
  ] },
  { title: 'Otobüs Bileti', links: [
    { label: 'İstanbul Otobüs Bileti', to: s('İstanbul', 'bus') }, { label: 'Ankara Otobüs Bileti', to: s('Ankara', 'bus') },
    { label: 'İzmir Otobüs Bileti', to: s('İzmir', 'bus') }, { label: 'Gece Seferleri', to: '/kategori/gece-seferleri' }, { label: 'Otobüs Firmaları', to: '/kategori/otobus-bileti' }
  ] },
  { title: 'Otel Rezervasyonu', links: [
    { label: 'Antalya Otelleri', to: '/otel/antalya' }, { label: 'Bodrum Otelleri', to: '/otel/bodrum' },
    { label: 'Kapadokya Otelleri', to: '/otel/kapadokya' }, { label: 'Termal Oteller', to: '/kategori/termal-oteller' }, { label: 'Butik Oteller', to: '/kategori/butik-oteller' }
  ] },
  { title: 'Araç Kiralama', links: [
    { label: 'İstanbul Araç Kiralama', to: s('İstanbul', 'car') }, { label: 'Antalya Araç Kiralama', to: s('Antalya', 'car') },
    { label: 'İzmir Araç Kiralama', to: s('İzmir', 'car') }, { label: 'Ekonomik Araçlar', to: '/kategori/ekonomik-araclar' }, { label: 'SUV ve Geniş Araçlar', to: '/kategori/suv-ve-genis-araclar' }
  ] },
  { title: 'Feribot Bileti', links: [
    { label: 'Yunan Adaları', to: '/kategori/yunan-adalari' }, { label: 'Kos', to: s('Kos', 'ferry') }, { label: 'Midilli', to: s('Midilli', 'ferry') },
    { label: 'Rodos', to: s('Rodos', 'ferry') }, { label: 'Sakız Adası', to: s('Sakız', 'ferry') }
  ] },
  { title: 'Turna Klon Kurumsal', links: [
    { label: 'Hakkımızda', to: '/hakkimizda' }, { label: 'Blog', to: '/blog' }, { label: 'Kampanyalar', to: '/kampanyalar' }
  ] },
  { title: 'Yardım ve Destek', links: [
    { label: 'Yardım ve İletişim', to: '/iletisim' }, { label: 'Sıkça Sorulan Sorular', to: '/sss' }, { label: 'Rezervasyon Kontrol', to: '/rezervasyon-kontrol' }
  ] },
  { title: 'Gizlilik ve Güvenlik', links: [
    { label: 'Kullanım Koşulları', to: '/kullanim-kosullari' }, { label: 'Gizlilik Politikası', to: '/gizlilik-politikasi' }, { label: 'İade ve Değişim Koşulları', to: '/iade-ve-degisim-kosullari' }
  ] }
]
const socials: Array<[IconName, string]> = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['youtube', 'YouTube'], ['linkedin', 'LinkedIn']]

const email = ref('')
const consent = ref(false)
const newsError = ref('')
function subscribe(): void {
  newsError.value = ''
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) { newsError.value = 'Geçerli bir e-posta adresi yazın.'; return }
  if (!consent.value) { newsError.value = 'Devam etmek için onay kutusunu işaretleyin.'; return }
  useToast().success('E-bülten kaydınız alındı (demo, e-posta gönderilmez).')
  email.value = ''
  consent.value = false
}
</script>

<template>
  <footer class="ft">
    <div class="container">
      <div class="ft__top">
        <div class="ft__social">
          <span>Bizi Takip Edin</span>
          <span v-for="[icon, label] in socials" :key="icon" class="ft__si" :title="`${label} (demo)`" role="img" :aria-label="label"><BaseIcon :name="icon" :size="24" /></span>
        </div>
      </div>

      <div class="ft__grid">
        <nav v-for="col in columns" :key="col.title" :aria-label="col.title">
          <h3>{{ col.title }}</h3>
          <ul><li v-for="l in col.links" :key="l.label"><NuxtLink :to="l.to">{{ l.label }}</NuxtLink></li></ul>
        </nav>
      </div>

      <div class="ft__boxes">
        <div class="ft__box ft__app">
          <div class="ft__app-text">
            <h3>Yeni Nesil Seyahat Uygulaması</h3>
            <p>Seyahat planlamak hiç bu kadar kolay olmamıştı. Aradığınız bilet ve konaklama birkaç dokunuş uzağınızda.</p>
            <div class="ft__stats">
              <div><strong>2M+</strong><span>Türkiye genelinde kullanıcıların tercihi (demo veri)</span></div>
              <div><strong>4.5<small>/5</small></strong><span>Kullanıcı yorumlarına göre (demo veri)</span></div>
              <BaseIcon class="ft__qr" name="qr" :size="76" />
            </div>
            <div class="ft__stores">
              <span class="ft__store" role="img" aria-label="Google Play (demo, bağlantı yok)"><BaseIcon name="googlePlay" :size="22" />Google Play'den İndir</span>
              <span class="ft__store" role="img" aria-label="App Store (demo, bağlantı yok)"><BaseIcon name="apple" :size="22" />Apple Store'dan İndir</span>
            </div>
          </div>
        </div>
        <div class="ft__side">
          <div class="ft__box ft__help">
            <BaseIcon name="comment" :size="40" />
            <div>
              <h3>Turna Klon, 7/24 Yanınızda</h3>
              <p>Sorularınız için <NuxtLink to="/iletisim">Yardım ve İletişim</NuxtLink> sayfasına göz atın. (Demo projedir, gerçek destek hattı yoktur.)</p>
            </div>
          </div>
          <form class="ft__box ft__news" novalidate @submit.prevent="subscribe">
            <BaseIcon name="send" :size="40" />
            <div class="ft__news-body">
              <h3>E-Bülten</h3>
              <p>Güncel indirim ve kampanyalardan haberdar olun.</p>
              <div class="ft__news-row">
                <input v-model="email" type="email" placeholder="E-posta adresiniz" aria-label="E-posta adresiniz">
                <button type="submit" aria-label="Kaydol"><BaseIcon name="chevronRight" :size="20" /></button>
              </div>
              <BaseCheckbox v-model="consent">Kampanya ve indirimlerle ilgili e-posta almak istiyorum.</BaseCheckbox>
              <p v-if="newsError" class="ft__err" role="alert">{{ newsError }}</p>
            </div>
          </form>
        </div>
      </div>
    </div>

    <div class="ft__bottom">
      <div class="container ft__bottom-in">
        <span>2026 © Turna Klon</span>
        <strong>Bu site resmi Turna sitesi değildir. Bir yazılım dersi için hazırlanmış arayüz klonudur; gerçek satış, rezervasyon ya da ödeme yapılmaz. Logo, kampanya ve otel görselleri turna.com'dandır (ödev belgesi izin verir); diğer fotoğraflar Pexels'in ücretsiz lisanslı görselleridir.</strong>
      </div>
    </div>
  </footer>
</template>

<style scoped>
/* turna.com alt bilgi: üstte 64px boşluk, sağda "Bizi Takip Edin"; 4 sütun (48px ara) 18px başlık, 16px gri bağlantılar;
   altında gri uygulama kutusu ve iki beyaz kutu (7/24 destek, e-bülten); en altta #f5f5f9 şerit */
.ft { background: #fff; border-top: 1px solid #e5e7eb; margin-top: var(--section-gap); }
.ft__top { display: flex; justify-content: flex-end; padding-top: 64px; }
.ft__social { display: flex; align-items: center; gap: 24px; font-weight: 600; font-size: 16px; color: var(--c-text); }
.ft__si { display: grid; color: var(--c-text); }
.ft__grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 32px 48px; padding: 64px 0 32px; }
.ft__grid h3 { font-size: 18px; line-height: 28px; font-weight: 600; color: var(--c-text); margin-bottom: 12px; }
.ft__grid ul { display: flex; flex-direction: column; gap: 12px; }
.ft__grid a { color: var(--c-text-soft); font-size: 16px; line-height: 24px; }
.ft__grid a:hover { color: var(--c-primary); }
.ft__boxes { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; padding: 32px 0 32px; }
.ft__box { border: 1px solid var(--c-border); border-radius: 10px; padding: 32px; background: #fff; }
.ft__box h3 { font-size: 18px; line-height: 28px; font-weight: 600; color: var(--c-text); }
.ft__box p { color: var(--c-text-soft); font-size: 16px; line-height: 24px; margin-top: 8px; }
.ft__box p a { color: var(--c-text-soft); text-decoration: underline; }
.ft__app { background: var(--c-bg-soft); border: 0; padding: 24px 32px; }
.ft__app-text { display: flex; flex-direction: column; gap: 24px; }
.ft__app-text > p { margin-top: -16px; }
.ft__stats { display: flex; align-items: center; gap: 24px; background: #fff; border: 1px solid var(--c-border); border-radius: 16px; padding: 24px; }
.ft__stats strong { display: block; font-size: 30px; line-height: 36px; font-weight: 600; color: var(--c-text); margin-bottom: 8px; }
.ft__stats small { font-size: 16px; font-weight: 400; color: #9ca3af; }
.ft__stats span { font-size: 14px; line-height: 20px; color: var(--c-text); display: block; max-width: 216px; }
.ft__qr { margin-left: auto; color: var(--c-text); flex-shrink: 0; }
.ft__stores { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.ft__store { display: inline-flex; align-items: center; justify-content: center; gap: 10px; height: 48px; border-radius: 8px; background: #000; color: #fff; font-size: 16px; font-weight: 600; }
.ft__side { display: flex; flex-direction: column; gap: 24px; }
.ft__help, .ft__news { display: flex; gap: 32px; align-items: flex-start; color: var(--c-text); }
.ft__news-body { flex: 1; }
.ft__news-row { display: flex; margin: 12px 0; height: 50px; border: 1px solid var(--c-border); border-radius: 10px; overflow: hidden; }
.ft__news-row input { flex: 1; border: 0; padding: 0 16px; font-size: 14px; outline: none; min-width: 0; }
.ft__news-row button { border: 0; background: var(--c-primary); color: #fff; width: 48px; display: grid; place-items: center; }
.ft__news :deep(label) { font-size: 14px; color: var(--c-text-soft); }
.ft__err { color: var(--c-danger) !important; }
.ft__bottom { background: var(--c-bg-soft); padding: 24px 0; font-size: 14px; color: var(--c-text); }
.ft__bottom-in { display: flex; justify-content: space-between; gap: 24px; flex-wrap: wrap; align-items: center; min-height: 84px; }
.ft__bottom-in > span { font-size: 16px; }
.ft__bottom strong { font-weight: 400; color: var(--c-text-soft); max-width: 715px; font-size: 14px; line-height: 20px; }
@media (max-width: 1023px) { .ft__grid { grid-template-columns: repeat(2, 1fr); gap: 32px 24px; } .ft__boxes { grid-template-columns: 1fr; } }
@media (max-width: 575px) {
  .ft__top { justify-content: flex-start; padding-top: 40px; }
  .ft__social { gap: 16px; flex-wrap: wrap; }
  .ft__grid { padding-top: 40px; gap: 24px 16px; }
  .ft__grid a { font-size: 14px; }
  .ft__qr { display: none; }
  .ft__stores { grid-template-columns: 1fr; }
  .ft__box { padding: 24px 20px; }
  .ft__help, .ft__news { gap: 16px; }
}
</style>
