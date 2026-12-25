<script setup lang="ts">
// SAYFA: Sıkça sorulan sorular (SSG). turna.com düzeni: gri zemin, büyük başlık, soru arama kutusu,
// 3 sütunlu kategori kartları; seçilen kategorinin soruları kartların altında açılır kapanır listede.
// Ürün kategorilerinin soruları ürün sayfalarındaki SSS ile aynı kaynaktan (utils/verticals) gelir.
import type { IconName } from '~/utils/icons'

definePageMeta({ sideRail: true })
useSeoPage({ title: 'Sıkça sorulan sorular', description: 'Uçak, otel, otobüs, araç kiralama, feribot, rezervasyon, ödeme ve üyelik hakkında sık sorulan sorular.' })
interface Faq { q: string; a: string }
interface Group { id: string; label: string; sub: string; icon: IconName; items: Faq[] }

const groups: Group[] = [
  { id: 'ucak', label: 'Uçak Bileti', sub: 'Uçuş, bagaj ve koltuk soruları', icon: 'plane', items: verticals.flight.items },
  { id: 'otobus', label: 'Otobüs Bileti', sub: 'Sefer ve koltuk soruları', icon: 'bus', items: verticals.bus.items },
  { id: 'otel', label: 'Otel Rezervasyonu', sub: 'Konaklama ve oda soruları', icon: 'bed', items: verticals.hotel.items },
  { id: 'feribot', label: 'Feribot Bileti', sub: 'Feribot seferleri hakkında', icon: 'ship', items: verticals.ferry.items },
  { id: 'arac', label: 'Araç Kiralama', sub: 'Kiralama ve teslim soruları', icon: 'car', items: verticals.car.items },
  {
    id: 'rezervasyon', label: 'Rezervasyon', sub: 'PNR ve rezervasyon takibi', icon: 'ticket', items: [
      { q: 'Rezervasyonumu nasıl görüntülerim?', a: 'Hesabım > Seyahatlerim sayfasında tüm rezervasyonlarınız listelenir. Üst menüdeki Rezervasyon kontrol bölümünden PNR kodu ve yolcu soyadı ile de arama yapabilirsiniz.' },
      { q: 'PNR kodu nedir?', a: 'Rezervasyonunuza verilen 6 karakterlik koddur. Ödeme tamamlandığında onay sayfasında gösterilir.' },
      { q: 'Birden fazla ürünü tek seferde alabilir miyim?', a: 'Evet. Uçuş, otel ve araç gibi farklı ürünleri sepete ekleyip tek ödeme adımında tamamlayabilirsiniz.' }
    ]
  },
  {
    id: 'odeme', label: 'Ödeme', sub: 'Ödeme ve kupon işlemleri', icon: 'card', items: [
      { q: 'Kart bilgisi istenecek mi?', a: 'Hayır. Bu bir ders projesi olduğu için ödeme adımı yalnızca bir benzetimdir; hiçbir kart bilgisi istenmez ve para çekilmez.' },
      { q: 'Hizmet bedeli nedir?', a: 'Her siparişe sabit bir hizmet bedeli eklenir. Tutar sepette ve ödeme özetinde ayrıca gösterilir.' },
      { q: 'Kupon kodunu nereye yazarım?', a: 'Sepet sayfasındaki kupon alanına yazabilirsiniz. Geçerli kodlar Kampanyalar sayfasında listelenir.' }
    ]
  },
  {
    id: 'iptal', label: 'İptal ve Değişiklik', sub: 'İptal, iade ve değişiklik', icon: 'change', items: [
      { q: 'Rezervasyonumu nasıl iptal ederim?', a: 'Seyahatlerim sayfasında ilgili rezervasyonu açın ve İptal et düğmesine basın. Demo olduğu için iade yapılmaz.' },
      { q: 'Esnek değişiklik hizmeti ne işe yarar?', a: 'Ödeme sırasında eklenen bu hizmet, gerçek bir sitede tarih değişikliği ücretini karşılar. Burada yalnızca örnek olarak fiyatlandırılır.' }
    ]
  },
  {
    id: 'uyelik', label: 'Üyelik', sub: 'Hesap ve puan işlemleri', icon: 'account', items: [
      { q: 'Üye olmadan rezervasyon yapabilir miyim?', a: 'Sepete ekleyebilirsiniz ancak ödeme adımına geçmek için giriş yapmanız gerekir; böylece rezervasyonlarınız hesabınızda saklanır.' },
      { q: 'Şifremi unuttum, ne yapmalıyım?', a: 'Giriş sayfasındaki Şifremi unuttum bağlantısından e-posta adresinizi girin. Firebase bağlıysa sıfırlama e-postası gönderilir.' },
      { q: 'Puanlarımı nerede görürüm?', a: 'Hesabım sayfasındaki Puan Detayları bölümünde toplam puanınız yazar.' }
    ]
  }
]

const active = ref(groups[0]?.id ?? '')
const q = ref('')
// /sss?kategori=otel → o kategori açık gelir. Sayfa derleme anında üretildiği için sorgu tarayıcıda okunur.
const route = useRoute()
onMounted(() => {
  const id = groups.find((g) => g.id === route.query.kategori)?.id
  if (id) pick(id)
})
const current = computed(() => groups.find((g) => g.id === active.value) ?? groups[0])
const hits = computed(() => {
  const term = q.value.trim().toLocaleLowerCase('tr')
  if (term.length < 2) return null
  return groups.flatMap((g) => g.items.filter((f) => (f.q + ' ' + f.a).toLocaleLowerCase('tr').includes(term)))
})
function pick(id: string) {
  active.value = id
  q.value = ''
  nextTick(() => document.getElementById('sss-liste')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}
</script>

<template>
  <div class="sss">
    <div class="container">
      <BreadcrumbTrail :items="[{ label: 'Sıkça sorulan sorular', to: '/sss' }]" />
      <h1 class="sss__title">Nasıl yardımcı olabiliriz?</h1>
      <p class="sss__lead">Bir kategori seçin ya da sorunuzu arayın.</p>
      <label class="sss__search">
        <span class="sr-only">Sorularda ara</span>
        <input v-model="q" type="search" placeholder="Sorularda ara">
        <BaseIcon name="search" :size="20" />
      </label>

      <template v-if="hits">
        <h2 class="sss__h2">Arama sonuçları</h2>
        <div class="sss__list">
          <AccordionItem v-for="f in hits" :key="f.q" :title="f.q"><p>{{ f.a }}</p></AccordionItem>
          <p v-if="!hits.length" class="sss__empty">Sonuç bulunamadı. <NuxtLink to="/iletisim">İletişim</NuxtLink> sayfasından bize yazabilirsiniz.</p>
        </div>
      </template>
      <template v-else>
        <h2 class="sss__h2">Kategoriler</h2>
        <div class="sss__grid">
          <button v-for="g in groups" :key="g.id" type="button" class="sss__card" :class="{ on: active === g.id }" :aria-pressed="active === g.id" @click="pick(g.id)">
            <BaseIcon :name="g.icon" :size="36" class="sss__ic" />
            <strong>{{ g.label }}</strong>
            <span>{{ g.sub }}</span>
          </button>
        </div>
        <section v-if="current" id="sss-liste" class="sss__list">
          <h2 class="sss__h2 sss__h2--in">{{ current.label }}</h2>
          <AccordionItem v-for="f in current.items" :key="f.q" :title="f.q"><p>{{ f.a }}</p></AccordionItem>
        </section>
      </template>
    </div>
  </div>
</template>

<style scoped>
/* turna.com 1440px: gri zemin, 44/68 başlık, 64px beyaz arama kutusu, 30/36 ara başlık,
   400x136 beyaz kategori kartları (3 sütun, 24px ara), 36px ikon, 18/28 başlık + 14/20 alt yazı. */
.sss { background: #f5f5f9; padding: 32px 0 72px; }
.sss__title { margin-top: 24px; font-size: 44px; line-height: 68px; font-weight: 600; }
.sss__lead { margin-top: 8px; font-size: 14px; line-height: 20px; color: #585b5e; }
.sss__search { position: relative; display: block; margin-top: 24px; }
.sss__search input { width: 100%; height: 64px; padding: 0 56px 0 20px; background: #fff; border: 0; border-radius: 10px; box-shadow: 0 2px 8px rgba(0, 0, 55, 0.06); font-size: 16px; font-weight: 600; }
.sss__search input:focus { outline: 2px solid var(--c-primary); }
.sss__search :deep(.icon) { position: absolute; right: 20px; top: 22px; pointer-events: none; }
.sss__h2 { margin: 32px 0 24px; font-size: 30px; line-height: 36px; font-weight: 600; }
.sss__h2--in { margin-top: 0; font-size: 24px; line-height: 32px; }
.sss__grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
.sss__card { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; min-height: 136px; padding: 16px; background: #fff; border: 1px solid transparent; border-radius: 10px; box-shadow: 0 2px 8px rgba(0, 0, 55, 0.06); text-align: left; cursor: pointer; font: inherit; color: inherit; }
.sss__card:hover, .sss__card.on { border-color: var(--c-primary); }
.sss__ic { color: #4a2d8c; margin-bottom: 12px; }
.sss__card strong { font-size: 18px; line-height: 28px; font-weight: 600; }
.sss__card span { font-size: 14px; line-height: 20px; color: #585b5e; }
.sss__list { margin-top: 32px; padding: 8px 24px; background: #fff; border-radius: 10px; scroll-margin-top: 96px; }
.sss__list .sss__h2--in { padding-top: 16px; margin-bottom: 8px; }
.sss__empty { padding: 16px 0; color: #585b5e; }
@media (max-width: 991px) { .sss__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .sss__title { font-size: 32px; line-height: 44px; } }
@media (max-width: 575px) { .sss__grid { grid-template-columns: 1fr; } }
</style>
