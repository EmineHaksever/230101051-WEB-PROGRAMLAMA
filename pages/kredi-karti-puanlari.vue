<script setup lang="ts">
// SAYFA: Kart Puan (SSR). turna.com'daki "kredi kartı puanları" sayfasının düzeni: başlık, iki adım (Puan Sorgula →
// Puan Aktar), solda kart kutusu, sağda tanıtım görseli; altında "Nasıl Çalışır?", blog yazıları ve SSS.
// ÖNEMLİ (yönerge): gerçek ödeme yoktur, kart numarası alan form eklenmez. Bu yüzden kart kutuları gerçekteki gibi
// görünür ama demo kartla dolu ve kilitlidir; sorgulama ve aktarma benzetimdir. Aktarılan puan üyenin hesabına eklenir.
import type { HomeContent } from '~/types'

definePageMeta({ sideRail: true })
useSeoPage({
  title: 'Kart puanlarını seyahate dönüştür',
  description: 'Kart puanlarınızı uçak, otobüs, feribot bileti, otel ve araç kiralamada kullanın. Ders projesi: kart bilgisi istenmez, işlem benzetimdir.'
})
const { data, pending, error, refresh } = await useApiData<HomeContent>('home', '/home')
const auth = useAuthStore()
const demoAccount = useDemoAccountStore()
const ui = useUiStore()
const toast = useToast()

onMounted(() => demoAccount.load())
watch(() => auth.user?.uid, () => { void demoAccount.load() })

const step = ref<1 | 2>(1)
const tab = ref<'new' | 'saved'>('new')
const querying = ref(false)
const found = ref(0)
const amount = ref('')
const amountError = ref('')
const transferring = ref(false)
const done = ref(false)

async function query(): Promise<void> {
  querying.value = true
  await new Promise((r) => setTimeout(r, 700))
  querying.value = false
  found.value = 1250
  amount.value = String(found.value)
  step.value = 2
}
async function transfer(): Promise<void> {
  amountError.value = ''
  const n = Number(amount.value.replace(/\D/g, ''))
  if (!n || n < 1) { amountError.value = 'Aktarılacak puanı yazın.'; return }
  if (n > found.value) { amountError.value = `En fazla ${found.value.toLocaleString('tr-TR')} puan aktarabilirsiniz.`; return }
  if (!auth.isLoggedIn) { ui.openLogin('/kredi-karti-puanlari', 'login'); return }
  transferring.value = true
  try {
    await demoAccount.load()
    await auth.updateProfile({ points: (auth.profile?.points ?? 0) + n })
    demoAccount.addMove('Kart puanı aktarımı', n)
    found.value -= n
    done.value = true
    toast.success(`${n.toLocaleString('tr-TR')} puan hesabınıza aktarıldı (demo).`)
  } catch (err) {
    amountError.value = authErrorMessageOf(err)
  } finally {
    transferring.value = false
  }
}
function restart(): void {
  step.value = 1
  done.value = false
}

const how = [
  { icon: 'shield' as const, title: 'Güvenle Sorgula', text: 'Kartınızdaki puanı birkaç saniyede görün.' },
  { icon: 'coins' as const, title: 'Puanlarını Aktar', text: 'Dilediğiniz kadarını hesabınıza taşıyın.' },
  { icon: 'calendar' as const, title: 'Süresini Uzat', text: 'Aktarılan puanlar 2 yıl boyunca geçerli kalır.' },
  { icon: 'plane' as const, title: 'Seyahatlerinde Kullan', text: 'Bilet ve rezervasyonlarda indirim olarak kullanın.' }
]
const faqs = [
  { q: 'Kart puanımı nasıl sorgularım?', a: 'Hesabınıza giriş yapıp "Kart Puanlarını Sorgula" düğmesine basmanız yeterli. Bu ders projesinde kart bilgisi istenmez; sorgu bir demo kartla yapılır.' },
  { q: 'Puanımı hesabıma nasıl aktarırım?', a: 'Sorgudan sonra açılan "Puan Aktar" adımında aktarmak istediğiniz miktarı yazıp onaylayın. Puan, Hesabım sayfasındaki puan bakiyenize eklenir.' },
  { q: 'Hangi kartların puanları geçerli?', a: 'Gerçek sitede anlaşmalı bankaların kartları geçerlidir. Bu demo projede yalnızca örnek kart kullanılır, hiçbir bankaya bağlanılmaz.' },
  { q: 'Aktardığım puanları hangi ürünlerde kullanabilirim?', a: 'Gerçek sitede puanlar rezervasyonlarda indirim olarak kullanılır. Bu ders projesinde puanlar yalnızca hesabınızda birikir, ödemede düşülmez.' }
]
</script>

<template>
  <div class="kp">
    <section class="kp__top">
      <div class="container">
        <div class="kp__intro">
          <h1>Kart Puanlarınızı Keyifli Seyahatlere Dönüştürün</h1>
          <p>Kart puanlarınızı uçak, otobüs ve feribot biletinde, otel rezervasyonunda ve araç kiralamada kullanın.</p>
        </div>

        <ol class="kp__steps" aria-label="Adımlar">
          <li :class="{ on: step >= 1 }" :aria-current="step === 1 ? 'step' : undefined"><span>1</span>Puan Sorgula</li>
          <li class="kp__line" aria-hidden="true" />
          <li :class="{ on: step === 2 }" :aria-current="step === 2 ? 'step' : undefined"><span>2</span>Puan Aktar</li>
        </ol>

        <div class="kp__grid">
          <div class="kp__card">
            <template v-if="step === 1">
              <div class="kp__tabs" role="tablist">
                <button type="button" role="tab" :aria-selected="tab === 'new'" :class="{ on: tab === 'new' }" @click="tab = 'new'">Yeni kart</button>
                <button type="button" role="tab" :aria-selected="tab === 'saved'" :class="{ on: tab === 'saved' }" @click="tab = 'saved'">Kayıtlı Kartlarım</button>
              </div>
              <div v-if="tab === 'new'" class="kp__form">
                <div class="kp__h">
                  <h2>Kart Bilgilerinizi Girin</h2>
                  <p><BaseIcon name="info" :size="18" />Ders projesi: gerçek kart bilgisi istenmez, sorgu demo kartla yapılır.</p>
                </div>
                <div class="kp__fields">
                  <BaseOutlinedInput model-value="•••• •••• •••• 4242 (demo kart)" label="Kart Numarası" disabled />
                  <div class="kp__two">
                    <BaseOutlinedInput model-value="12/29" label="Son Kullanma Tarihi" disabled />
                    <div class="kp__cvv"><BaseOutlinedInput model-value="•••" label="CVV" disabled /><BaseIcon name="info" :size="22" class="kp__cvv-i" /></div>
                  </div>
                </div>
                <button type="button" class="kp__btn" :disabled="querying" @click="query">{{ querying ? 'Sorgulanıyor…' : 'Kart Puanlarını Sorgula' }}<BaseIcon name="chevronRight" :size="20" /></button>
              </div>
              <div v-else class="kp__form">
                <div class="kp__h"><h2>Kayıtlı Kartlarım</h2></div>
                <ClientOnly>
                  <template v-if="auth.isLoggedIn">
                    <label v-for="c in demoAccount.cards" :key="c.id" class="kp__saved"><input type="radio" :checked="c.isDefault" name="kp-card"><BaseIcon name="cardFilled" :size="26" /><span><strong>{{ c.name }}</strong><small>{{ c.brand }} •••• {{ c.last4 }} · Son kullanma {{ c.expiry }}</small></span></label>
                    <p v-if="!demoAccount.cards.length" class="kp__muted">Kayıtlı kartınız yok. <NuxtLink to="/hesabim/kartlarim">Kart ekleyin</NuxtLink></p>
                    <button v-else type="button" class="kp__btn" :disabled="querying" @click="query">{{ querying ? 'Sorgulanıyor…' : 'Kart Puanlarını Sorgula' }}<BaseIcon name="chevronRight" :size="20" /></button>
                  </template>
                  <template v-else>
                    <p class="kp__muted">Kayıtlı kartlarınızı görmek için giriş yapın.</p>
                    <button type="button" class="kp__btn" @click="ui.openLogin('/kredi-karti-puanlari', 'login')">Giriş Yap</button>
                  </template>
                </ClientOnly>
              </div>
            </template>

            <div v-else class="kp__form">
              <div class="kp__h">
                <h2>{{ done ? 'Puanlarınız aktarıldı' : 'Puanlarınızı Aktarın' }}</h2>
                <p><BaseIcon name="info" :size="18" />Demo kartınızda kalan puan: <b>{{ found.toLocaleString('tr-TR') }}</b></p>
              </div>
              <template v-if="!done">
                <div>
                  <BaseOutlinedInput v-model="amount" label="Aktarılacak puan" :invalid="!!amountError" />
                  <p v-if="amountError" class="kp__err">{{ amountError }}</p>
                </div>
                <button type="button" class="kp__btn" :disabled="transferring" @click="transfer">{{ transferring ? 'Aktarılıyor…' : 'Puanları Hesabıma Aktar' }}<BaseIcon name="chevronRight" :size="20" /></button>
              </template>
              <template v-else>
                <p class="kp__muted">Güncel puan bakiyeniz: <b>{{ (auth.profile?.points ?? 0).toLocaleString('tr-TR') }}</b>. Bu projede puanlar ödemede düşülmez.</p>
                <NuxtLink to="/hesabim" class="kp__btn">Hesabıma Git<BaseIcon name="chevronRight" :size="20" /></NuxtLink>
              </template>
              <button type="button" class="kp__back" @click="restart">Başka kart sorgula</button>
            </div>
          </div>

          <div class="kp__media">
            <div class="kp__visual" role="img" aria-label="Kart puanlarının hesaba aktarılmasını anlatan çizim">
              <div class="kp__plastic"><span class="kp__chip" /><span class="kp__num">•••• •••• •••• 4242</span><span class="kp__brand">turna klon</span></div>
              <span v-for="i in 5" :key="i" class="kp__coin" :class="`kp__coin--${i}`"><BaseIcon name="chevronDoubleRight" :size="18" /></span>
              <p class="kp__slogan">Kart puanlarınızı<br><b>hesabınıza</b><br><b>nasıl aktarırsınız?</b></p>
            </div>
            <p class="kp__caption">Sol taraftaki iki adımı izleyerek puanlarınızı hemen hesabınıza aktarabilirsiniz.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="kp__how">
      <div class="container">
        <div class="kp__intro kp__intro--left">
          <h2>Nasıl Çalışır?</h2>
          <p>Kart puanlarınızı hesabınıza aktararak 2 yıl boyunca seyahatlerinizde kullanın.</p>
        </div>
        <div class="kp__howgrid">
          <NuxtLink v-for="h in how" :key="h.title" to="/sss?kategori=uyelik" class="kp__howcard" :title="h.text">
            <span class="kp__howico"><BaseIcon :name="h.icon" :size="24" /></span><span>{{ h.title }}</span>
          </NuxtLink>
        </div>
      </div>
    </section>

    <section v-if="error" class="kp__blog">
      <div class="container"><ErrorState :message="apiErrorMessage(error)" @retry="refresh()" /></div>
    </section>
    <section v-else-if="pending && !data" class="kp__blog">
      <div class="container">
        <BaseSkeleton width="220px" height="28px" />
        <div class="kp__bloggrid">
          <div v-for="i in 3" :key="i" class="kp__skelcard">
            <BaseSkeleton height="200px" radius="0" />
            <div class="kp__skelbody">
              <BaseSkeleton height="20px" width="75%" />
              <BaseSkeleton height="14px" />
              <BaseSkeleton height="14px" width="55%" />
            </div>
          </div>
        </div>
      </div>
    </section>
    <section v-else-if="data?.blogPosts?.length" class="kp__blog">
      <div class="container"><BlogSection :posts="data.blogPosts" /></div>
    </section>
    <section v-else class="kp__blog">
      <div class="container">
        <EmptyState icon="comment" title="Henüz blog yazısı yok" text="Yeni yazılar eklendiğinde burada listelenecek." action-label="Tüm yazılar" action-to="/blog" />
      </div>
    </section>

    <section class="kp__faq">
      <div class="container">
        <h2>Sıkça Sorulan Sorular</h2>
        <div><AccordionItem v-for="f in faqs" :key="f.q" :title="f.q"><p>{{ f.a }}</p></AccordionItem></div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* turna.com ölçüleri: üst bölüm #f5f5f9 32/40px; başlık 30px/600; adımlar 40px daire; kart 10px köşe 20px boşluk */
.kp__top { background: var(--c-bg-soft); padding: 32px 0 40px; }
.kp__intro { display: flex; flex-direction: column; gap: 8px; text-align: center; }
.kp__intro--left { text-align: left; gap: 16px; }
.kp__intro h1, .kp__intro h2, .kp__faq h2 { font-size: 30px; line-height: 36px; font-weight: 600; color: var(--c-text); }
.kp__intro p { font-size: 16px; color: var(--c-text-soft); }
.kp__steps { display: flex; justify-content: center; align-items: center; gap: 16px; margin: 48px 0 44px; }
.kp__steps li { display: flex; align-items: center; gap: 12px; font-size: 16px; font-weight: 500; color: #a4a6a9; }
.kp__steps li span { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; font-size: 14px; background: #ebedef; border: 5px solid #e9e9ea; color: #a4a6a9; }
.kp__steps li.on { color: var(--c-primary); }
.kp__steps li.on span { background: var(--c-primary); border-color: var(--c-border); color: #fff; }
.kp__line { width: 60px; height: 1px; background: var(--c-border); }
.kp__grid { display: grid; grid-template-columns: 615fr 593fr; gap: 40px; align-items: start; }
.kp__card { background: #fff; border: 1px solid #e9e9ea; border-radius: 10px; padding: 20px; display: flex; flex-direction: column; gap: 24px; }
.kp__tabs { display: flex; gap: 16px; }
.kp__tabs button { height: 34px; padding: 0 12px; border: 1px solid #e9e9ea; border-radius: 10px; background: #fff; font-size: 16px; color: var(--c-text); }
.kp__tabs button.on { border-color: var(--c-primary); color: var(--c-primary); }
.kp__form { display: flex; flex-direction: column; gap: 24px; }
.kp__h { display: flex; flex-direction: column; gap: 4px; }
.kp__h h2 { font-size: 18px; line-height: 28px; font-weight: 600; color: var(--c-text); }
.kp__h p { display: flex; align-items: center; gap: 8px; font-size: 14px; color: #909294; }
.kp__fields { display: flex; flex-direction: column; gap: 16px; }
.kp__two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.kp__cvv { position: relative; }
.kp__cvv-i { position: absolute; right: 16px; top: 17px; color: #8a8d93; }
.kp__btn { height: 50px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; border: 0; border-radius: 10px; background: var(--c-primary); color: #fff; font-size: 16px; font-weight: 500; box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05); }
.kp__btn:hover:not(:disabled) { background: var(--c-primary-dark); }
.kp__btn:disabled { opacity: 0.7; }
.kp__back { align-self: center; border: 0; background: none; color: var(--c-primary); font-size: 14px; font-weight: 500; }
.kp__err { margin-top: 4px; color: var(--c-danger); font-size: 13px; }
.kp__muted { color: var(--c-text-soft); font-size: 15px; }
.kp__saved { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border: 1px solid var(--c-primary); border-radius: 10px; background: #f2f2f9; color: var(--c-primary); }
.kp__saved input { accent-color: var(--c-primary); }
.kp__saved span { display: flex; flex-direction: column; color: var(--c-text); }
.kp__saved small { color: var(--c-text-soft); }

.kp__media { display: flex; flex-direction: column; gap: 16px; padding-top: 4px; }
.kp__visual { position: relative; aspect-ratio: 593 / 334; border-radius: 8px; overflow: hidden; background: linear-gradient(180deg, #e8e8ef 0%, #fff 30%); }
.kp__plastic { position: absolute; left: 13%; top: 30%; width: 38%; aspect-ratio: 1.58; border-radius: 12px; transform: rotate(-10deg); background: linear-gradient(135deg, #1c2a8a, #3045d6 60%, #6c7cff); box-shadow: 0 18px 30px rgba(1, 0, 127, 0.3); color: #fff; padding: 8% 7%; display: flex; flex-direction: column; justify-content: space-between; font-size: 12px; }
.kp__chip { width: 18%; aspect-ratio: 1.3; border-radius: 3px; background: linear-gradient(135deg, #f6d365, #e0a93b); }
.kp__num { letter-spacing: 1px; font-weight: 600; }
.kp__brand { font-family: var(--font-logo); font-weight: 900; opacity: 0.8; }
.kp__coin { position: absolute; width: 44px; height: 44px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #ffe680, #f2b705 70%); color: #c58a00; display: grid; place-items: center; box-shadow: 0 6px 12px rgba(180, 120, 0, 0.3); }
.kp__coin--1 { left: 9%; top: 18%; }
.kp__coin--2 { left: 36%; top: 12%; width: 38px; height: 38px; }
.kp__coin--3 { left: 6%; top: 58%; width: 34px; height: 34px; }
.kp__coin--4 { left: 28%; top: 72%; }
.kp__coin--5 { left: 52%; top: 50%; width: 30px; height: 30px; }
.kp__slogan { position: absolute; right: 6%; top: 34%; font-size: clamp(16px, 2.2vw, 30px); line-height: 1.25; color: var(--c-primary); }
.kp__caption { text-align: center; font-size: 16px; color: #909294; padding-top: 16px; border-top: 1px solid var(--c-border); }

.kp__how { background: var(--c-bg-soft); border-top: 1px solid #e9e9ea; padding: 40px 0; }
.kp__howgrid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px 32px; margin-top: 32px; }
.kp__howcard { display: flex; align-items: center; gap: 16px; padding: 24px; background: #fff; border-radius: 10px; box-shadow: 0 4px 8px 2px rgba(20, 20, 20, 0.03); font-size: 16px; font-weight: 500; color: var(--c-text); }
.kp__howcard:hover { box-shadow: 0 6px 16px rgba(20, 20, 20, 0.08); }
.kp__howico { width: 40px; height: 40px; border-radius: 10px; background: #f2f2f9; color: var(--c-primary); display: grid; place-items: center; }
.kp__blog { padding: 48px 0; }
.kp__bloggrid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; margin-top: 24px; }
.kp__skelcard { border: 1px solid var(--c-border); border-radius: 10px; overflow: hidden; background: #fff; }
.kp__skelbody { padding: 16px; display: flex; flex-direction: column; gap: 10px; }
.kp__faq { background: var(--c-bg-soft); padding: 56px 0; }
.kp__faq h2 { margin-bottom: 24px; }
@media (max-width: 1023px) { .kp__grid { grid-template-columns: 1fr; } .kp__bloggrid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 575px) { .kp__bloggrid { grid-template-columns: 1fr; } }
@media (max-width: 767px) {
  .kp__intro h1, .kp__intro h2, .kp__faq h2 { font-size: 22px; line-height: 28px; }
  .kp__steps { margin: 28px 0; }
  .kp__line { width: 24px; }
  .kp__howgrid { grid-template-columns: 1fr; }
  .kp__two { grid-template-columns: 1fr; }
}
</style>
