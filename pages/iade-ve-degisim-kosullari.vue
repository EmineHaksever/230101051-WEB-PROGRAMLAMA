<script setup lang="ts">
// SAYFA: İade ve değişim koşulları (SSG). Ürün türüne göre örnek iptal kuralları; demo olduğu için para iadesi yoktur.
definePageMeta({ sideRail: true })
useSeoPage({ title: 'İade ve değişim koşulları', description: 'Uçak, otel, otobüs, araç ve feribot rezervasyonları için örnek iptal ve değişiklik kuralları.', type: 'article' })
const rules = [
  { type: 'Uçak bileti', cancel: 'Kalkıştan 24 saat öncesine kadar', change: 'Esnek değişiklik hizmetiyle ücretsiz' },
  { type: 'Otel', cancel: 'Girişten 3 gün öncesine kadar', change: 'Müsaitliğe göre tarih değişikliği' },
  { type: 'Otobüs bileti', cancel: 'Kalkıştan 6 saat öncesine kadar', change: 'Aynı firmanın başka seferine' },
  { type: 'Araç kiralama', cancel: 'Teslim alıştan 48 saat öncesine kadar', change: 'Teslim yeri ve saati değiştirilebilir' },
  { type: 'Feribot bileti', cancel: 'Kalkıştan 24 saat öncesine kadar', change: 'Aynı hattın başka seferine' }
]
</script>

<template>
  <InfoPageShell title="İade ve değişim koşulları" path="/iade-ve-degisim-kosullari" lead="Aşağıdaki kurallar gerçekçi bir akış göstermek için uydurulmuş örneklerdir. Bu sitede ödeme alınmadığı için hiçbir durumda para iadesi yapılmaz.">
    <h2>Ürüne göre kurallar</h2>
    <div class="rt">
      <table>
        <thead><tr><th>Ürün</th><th>Ücretsiz iptal</th><th>Değişiklik</th></tr></thead>
        <tbody><tr v-for="r in rules" :key="r.type"><th scope="row">{{ r.type }}</th><td>{{ r.cancel }}</td><td>{{ r.change }}</td></tr></tbody>
      </table>
    </div>
    <h2>İptal nasıl yapılır?</h2>
    <p>Hesabım > Seyahatlerim sayfasında rezervasyonu açıp İptal et düğmesine basın. Rezervasyonun durumu hemen İptal edildi olarak değişir.</p>
    <h2>Hizmet bedeli</h2>
    <p>Siparişe eklenen sabit hizmet bedeli iptalde geri ödenmiş sayılmaz. Bilet koruma hizmeti alındıysa gerçek bir sitede bu bedel de karşılanırdı.</p>
  </InfoPageShell>
</template>

<style scoped>
.rt { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 15px; }
th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--c-border); }
thead th { background: var(--c-bg-soft); font-size: 14px; }
</style>
