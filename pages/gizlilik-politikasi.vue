<script setup lang="ts">
// SAYFA: Gizlilik politikası (SSG). Ders projesine özgü, kendi cümlelerimizle yazılmış kısa metin.
definePageMeta({ sideRail: true })
useSeoPage({ title: 'Gizlilik politikası', description: 'Turna Klon ders projesinde hangi verilerin nerede saklandığı ve nasıl silinebileceği.', type: 'article' })
</script>

<template>
  <InfoPageShell title="Gizlilik politikası" path="/gizlilik-politikasi" lead="Bu sayfa, ders projesinde hangi bilgilerin tutulduğunu sade bir dille anlatır. Hukuki bir metin değildir.">
    <h2>Hangi bilgileri tutuyoruz?</h2>
    <ul>
      <li>Üyelik için e-posta adresi ve şifre (şifre yalnızca Firebase Authentication tarafından saklanır, uygulama görmez).</li>
      <li>Profil bilgileri: ad, soyad, telefon, doğum tarihi ve cinsiyet (isteğe bağlı).</li>
      <li>Sepet, favoriler, fatura adresleri, rezervasyonlar ve yazdığınız yorumlar.</li>
    </ul>
    <h2>Nerede saklanıyor?</h2>
    <p>Firebase anahtarları tanımlıysa bu bilgiler projeyi kuran kişinin kendi Firestore veritabanında tutulur. Güvenlik kuralları her kullanıcının yalnızca kendi kayıtlarını okuyup yazmasına izin verir. Anahtar yoksa uygulama demo moduna geçer ve her şey yalnızca tarayıcınızın yerel deposunda kalır.</p>
    <h2>Ödeme bilgisi</h2>
    <p>Kart numarası, son kullanma tarihi ya da güvenlik kodu hiçbir adımda istenmez ve saklanmaz. Ödeme adımı bir benzetimdir. Kayıtlı Kartlarım sayfasındaki kartlar rastgele numaralı örneklerdir; fiyat alarmları, puan hareketleri ve doğrulama durumuyla birlikte yalnızca bu tarayıcıda durur.</p>
    <h2>Çerezler</h2>
    <p>Yalnızca sitenin çalışması için gereken yerel depolama kullanılır: oturum, sepet ve çerez bildirimi tercihi. Reklam ya da izleme çerezi yoktur.</p>
    <h2>Verilerimi nasıl silerim?</h2>
    <p>Demo modunda tarayıcınızın site verilerini temizlemeniz yeterlidir. Firebase kullanılıyorsa projeyi kuran kişi Firebase konsolundan hesabı ve kayıtları silebilir.</p>
  </InfoPageShell>
</template>
