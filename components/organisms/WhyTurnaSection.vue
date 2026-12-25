<script setup lang="ts">
// ORGANİZMA: "Seyahatlerinizde Neden Turna'yı Tercih Etmelisiniz?" Turna'daki gibi #f5f5f9 zeminli kutuda
// düz yazı; kapalıyken yazının bir kısmı görünür ve "Daha Fazla Göster" ile tamamı açılır. Metinler bu proje için yazıldı.
defineProps<{ title?: string; intro?: string }>()
const open = ref(false)
const items = [
  { title: 'Akıllı Rota Önerileri', text: 'Farklı firmaların seferlerini birleştirerek daha uygun fiyatlı seçenekleri bir arada gösterir.' },
  { title: 'Tek Sepet', text: 'Uçak, otel, otobüs, araç ve feribotu aynı sepette toplayıp tek seferde rezervasyon yapabilirsiniz.' },
  { title: 'Kolay İptal', text: 'Rezervasyonlarınızı hesabınızdan ya da Rezervasyon Kontrol ekranından birkaç adımda iptal edebilirsiniz.' },
  { title: 'Turna Puan', text: 'Üye olarak yaptığınız her rezervasyondan puan kazanırsınız.' },
  { title: 'Kampanya Kodları', text: 'Kampanyalar sayfasındaki kodları sepette kullanarak indirim kazanabilirsiniz.' },
  { title: 'Yardım Merkezi', text: 'Sık sorulan sorular ve iletişim formuyla aklınıza takılan her şeyi sorabilirsiniz.' }
]
</script>

<template>
  <section class="wt">
    <h2>{{ title ?? "Seyahatlerinizde Neden Turna'yı Tercih Etmelisiniz?" }}</h2>
    <div class="wt__body" :class="{ 'wt__body--open': open }">
      <p v-if="intro">{{ intro }}</p>
      <p v-else>Seyahat planlamak çoğu zaman karmaşık ve zaman alan bir işe dönüşebilir. Bu arayüz; uçak, otel, otobüs, araç ve feribot seçeneklerini tek bir yerde bir araya getirerek planlamayı sadeleştirmek için tasarlandı.</p>
      <h3>Turna Klon: Tek Ekranda Seyahat</h3>
      <p>Arama, karşılaştırma, sepet ve ödeme adımları aynı akışın parçasıdır; bir ürün türünden diğerine geçerken baştan başlamanız gerekmez.</p>
      <p>Bu sayede şunları kolayca yapabilirsiniz:</p>
      <ul>
        <li v-for="i in items" :key="i.title"><strong>{{ i.title }}:</strong> {{ i.text }}</li>
      </ul>
    </div>
    <button type="button" class="wt__more" :aria-expanded="open" @click="open = !open">{{ open ? 'Daha Az Göster' : 'Daha Fazla Göster' }}<BaseIcon :name="open ? 'chevronUp' : 'chevronDown'" :size="24" /></button>
    <svg class="wt__deco" viewBox="0 0 160 140" aria-hidden="true"><path d="M20 0h55l55 70-55 70H20l55-70z" fill="#e4e2f4" /><path d="M90 0h55l-55 70 55 70H90l-55-70z" fill="#dcdaf0" opacity=".6" /></svg>
  </section>
</template>

<style scoped>
/* turna.com: #f5f5f9 zemin, 10px köşe, 32px iç boşluk; başlık 29px, metin 16px/22px, paragraflar arası 24px, kapalıyken degrade yok */
.wt { position: relative; overflow: hidden; background: var(--c-bg-soft); border-radius: 10px; padding: 32px; }
.wt h2 { position: relative; z-index: 1; font-size: 29px; line-height: 32px; font-weight: 600; color: var(--c-text); margin-bottom: 40px; }
.wt__body { position: relative; z-index: 1; max-height: 212px; overflow: hidden; display: flex; flex-direction: column; gap: 24px; font-size: 16px; line-height: 22.08px; color: var(--c-text); }
.wt__body--open { max-height: none; }
.wt__body h3 { font-size: 16px; line-height: 22.08px; font-weight: 700; }
.wt__body ul { display: flex; flex-direction: column; gap: 8px; padding-left: 20px; list-style: disc; }
.wt__more { position: relative; z-index: 1; display: flex; align-items: center; gap: 4px; margin: 16px auto 0; border: 0; background: none; color: var(--c-primary); font-weight: 500; font-size: 18px; line-height: 28px; }
.wt__deco { position: absolute; right: -60px; bottom: -24px; width: 273px; height: 200px; z-index: 0; }
@media (max-width: 767px) { .wt { padding: 24px 20px; } .wt h2 { font-size: 22px; line-height: 28px; margin-bottom: 20px; } .wt__deco { display: none; } }
</style>
