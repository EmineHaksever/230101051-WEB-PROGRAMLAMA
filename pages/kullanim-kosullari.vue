<script setup lang="ts">
// SAYFA: Kullanım koşulları (SSG). Ders projesinin kullanım çerçevesi.
definePageMeta({ sideRail: true })
useSeoPage({ title: 'Kullanım koşulları', description: 'Turna Klon ders projesinin kullanım çerçevesi ve sorumluluk sınırları.', type: 'article' })
</script>

<template>
  <InfoPageShell title="Kullanım koşulları" path="/kullanim-kosullari" lead="Siteyi kullanarak aşağıdaki noktaları bildiğinizi kabul edersiniz.">
    <h2>1. Projenin amacı</h2>
    <p>Bu site bir üniversite dersi için hazırlanmış eğitim amaçlı bir arayüz klonudur. Ticari bir hizmet sunmaz ve resmi Turna sitesi değildir.</p>
    <h2>2. Rezervasyonlar</h2>
    <p>Sitede oluşturulan rezervasyonlar, PNR kodları ve faturalar gerçek değildir. Bunlarla seyahat edilemez ve hiçbir firmaya iletilmez.</p>
    <h2>3. Fiyatlar ve içerik</h2>
    <p>Ürünler, fiyatlar, kampanyalar ve yorumlar örnek veridir. Gerçek fiyatları ya da müsaitliği yansıtmaz.</p>
    <h2>4. Hesaplar</h2>
    <p>Üyelik yalnızca projeyi denemek içindir. Gerçek şifrenizi ya da kişisel bilgilerinizi kullanmamanızı öneririz; demo hesabıyla tüm akışı deneyebilirsiniz.</p>
    <h2>5. Görseller ve markalar</h2>
    <p>Fotoğraflar Pexels lisansıyla kullanılmıştır. Sitede adı geçen havayolu, otel ve firma adları yalnızca örnek içerik için yazılmıştır.</p>
  </InfoPageShell>
</template>
