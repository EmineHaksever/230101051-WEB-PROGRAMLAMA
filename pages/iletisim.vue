<script setup lang="ts">
// SAYFA: Yardım / İletişim (SSG). turna.com'daki /iletisim düzeni: üstte "Desteğe mi ihtiyacınız var?" ve üç kart
// (Canlı Chat · Bize Yazın · Sıkça Sorulan Sorular), ortada iletişim bilgileri ve "Bize Yazın" formu, altta ürüne göre
// sık sorulan sorular. Solda ikon şeridi vardır. Form doğrulamalıdır; gönderim benzetimdir, hiçbir yere iletilmez.
// Gerçek bir firmaya ait telefon, adres ya da e-posta kullanılmamıştır (yönerge).
import type { ProductType } from '~/types'

definePageMeta({ sideRail: true })
useSeoPage({ title: 'Yardım ve İletişim', description: 'Turna Klon ders projesi hakkında soru ve önerileriniz için iletişim formu ve sık sorulan sorular.' })
const toast = useToast()
const topics = ['Rezervasyonum hakkında', 'İptal ve iade', 'Ödeme ve fatura', 'Öneri ve görüş', 'Diğer']
const empty = { email: '', name: '', phone: '', topic: '', pnr: '', message: '', mailOk: false, smsOk: false }
const form = reactive({ ...empty })
const { errors, validate, validateField, clearErrors } = useFormValidation(form, {
  email: [validators.required('E-posta adresinizi girin.'), validators.email()],
  name: [validators.required('Adınızı ve soyadınızı girin.'), validators.name(), validators.minLength(3)],
  phone: [(v) => String(v).replace(/\D/g, '') === '' || /^5\d{9}$/.test(String(v).replace(/\D/g, '')) || 'Telefon 5XX XXX XXXX biçiminde olmalı.'],
  topic: [validators.required('Bir konu seçin.')],
  pnr: [(v) => String(v).trim() === '' || /^[A-Z0-9]{6}$/i.test(String(v).trim()) || 'PNR numarası 6 karakterdir.'],
  message: [validators.required('Mesajınızı yazın.'), validators.minLength(20, 'Mesaj en az 20 karakter olmalı.'), validators.maxLength(1000)]
})
const sending = ref(false)
const sent = ref(false)
const formEl = ref<HTMLElement | null>(null)
async function submit(): Promise<void> {
  if (!validate()) return
  sending.value = true
  await new Promise((resolve) => setTimeout(resolve, 800))
  sending.value = false
  sent.value = true
  toast.success('Mesajınız alındı (demo, hiçbir yere gönderilmedi).')
}
function again(): void {
  Object.assign(form, empty)
  clearErrors()
  sent.value = false
}
function scrollToForm(): void {
  formEl.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
function chat(): void {
  toast.info('Canlı destek bu ders projesinde yoktur; "Bize Yazın" formunu kullanabilirsiniz.')
}

// "Size Nasıl Yardımcı Olabiliriz?" bölümü: ürün türüne göre üç soru (SSS sayfasına gider)
const types: ProductType[] = ['flight', 'hotel', 'bus', 'car', 'ferry']
const helpType = ref<ProductType>('flight')
const helpQuestions: Record<ProductType, string[]> = {
  flight: ['Uçak biletimi nasıl iptal ederim?', 'Uçuş tarihimi değiştirebilir miyim?', 'Bagaj hakkımı nereden görürüm?'],
  hotel: ['Otel rezervasyonumu nasıl iptal ederim?', 'Giriş tarihimi değiştirebilir miyim?', 'Otele çocukla gidersem ücret değişir mi?'],
  bus: ['Otobüs biletimi nasıl iptal ederim?', 'Koltuğumu değiştirebilir miyim?', 'Biletimi açığa alabilir miyim?'],
  car: ['Araç rezervasyonumu nasıl iptal ederim?', 'Aracı başka şehre bırakabilir miyim?', 'Ehliyet yaşı sınırı var mı?'],
  ferry: ['Feribot biletimi nasıl iptal ederim?', 'Araçla feribota binebilir miyim?', 'Yunan adaları için vize gerekir mi?']
}
// SSS sayfasındaki kategori kimlikleri
const faqGroups: Record<ProductType, string> = { flight: 'ucak', hotel: 'otel', bus: 'otobus', car: 'arac', ferry: 'feribot' }
</script>

<template>
  <div class="ct">
    <section class="ct__top">
      <div class="container">
        <nav class="ct__crumb" aria-label="Sayfa yolu"><NuxtLink to="/">Turna Klon</NuxtLink><BaseIcon name="chevronRight" :size="12" /><span aria-current="page">İletişim</span></nav>
        <h1>Desteğe mi ihtiyacınız var?</h1>
        <p class="ct__lead">Destek kanallarımızdan ücretsiz yardım alabilirsiniz. Sık sorulan soruları inceleyerek aradığınız bilgiye hızlıca ulaşabilirsiniz.</p>
        <div class="ct__cards">
          <button type="button" class="ct__card" @click="chat"><span><BaseIcon name="comment" :size="28" />Canlı Chat</span><BaseIcon name="chevronRight" :size="22" /></button>
          <button type="button" class="ct__card" @click="scrollToForm"><span><BaseIcon name="mail" :size="28" />Bize Yazın</span><BaseIcon name="chevronRight" :size="22" /></button>
          <NuxtLink to="/sss" class="ct__card"><span><BaseIcon name="faq" :size="28" />Sıkça Sorulan Sorular</span><BaseIcon name="chevronRight" :size="22" /></NuxtLink>
        </div>
      </div>
    </section>

    <section class="container ct__main">
      <div class="ct__intro">
        <h2>Bizimle İletişime Geçin</h2>
        <p>Destek kanallarının hepsine buradan ulaşabilirsiniz. İhtiyacınıza uygun kanalı seçerek talebinizi güvenle iletebilir, en kısa sürede yanıt alabilirsiniz.</p>
      </div>
      <div class="ct__row">
        <div class="ct__art"><HeroCollage /></div>
        <div class="ct__info">
          <h3>İletişim Bilgilerimiz</h3>
          <p>Görüş, öneri ve destek talepleriniz için aşağıdaki bilgileri kullanabilirsiniz. (Ders projesi: bilgiler örnektir.)</p>
          <ul>
            <li><BaseIcon name="mail" :size="30" /><div><strong>E-posta</strong><span>destek@turnaklon.example</span></div></li>
            <li><BaseIcon name="phone" :size="30" /><div><strong>Telefon</strong><span>0 000 000 00 00 (demo)</span></div></li>
            <li><BaseIcon name="building" :size="30" /><div><strong>Adres</strong><span>Web Programlama Dersi Proje Ofisi<br>Örnek Mahallesi, Ders Sokak No: 1<br>İstanbul (örnek adres)</span></div></li>
          </ul>
        </div>
      </div>

      <div class="ct__row ct__row--form">
        <div class="ct__side">
          <h2>Desteğe İhtiyacınız Olduğunda 7/24 Yanınızdayız</h2>
          <p>Uçak, otobüs ve feribot bileti, otel rezervasyonu ve araç kiralamayla ilgili sorularınız için formu doldurarak bize ulaşabilirsiniz. Konunun hızlı incelenmesi için rezervasyon numaranızı ve iletişim bilgilerinizi eklemenizi rica ederiz.</p>
          <p>Formdan ilettiğiniz sorulara e-posta ya da telefonla en kısa sürede dönüş yapılır. (Demo: gerçek bir yanıt gönderilmez.)</p>
        </div>
        <div ref="formEl" class="ct__formwrap">
          <div v-if="sent" class="ct__sent" role="status">
            <BaseIcon name="checkCircle" :size="40" />
            <strong>Teşekkürler, {{ form.name }}.</strong>
            <p>Mesajınız alındı. Demo olduğu için yanıt gönderilmeyecek.</p>
            <button type="button" class="ct__btn ct__btn--line" @click="again">Yeni mesaj yaz</button>
          </div>
          <form v-else class="ct__form" novalidate @submit.prevent="submit">
            <strong class="ct__ftitle">Bize Yazın</strong>
            <div class="ct__two">
              <div><BaseOutlinedInput v-model="form.email" label="E-posta Adresi" type="email" autocomplete="email" :invalid="!!errors.email" @blur="validateField('email')" /><p v-if="errors.email" class="ct__err">{{ errors.email }}</p></div>
              <div><BaseOutlinedInput v-model="form.name" label="Ad Soyad" autocomplete="name" :invalid="!!errors.name" @blur="validateField('name')" /><p v-if="errors.name" class="ct__err">{{ errors.name }}</p></div>
            </div>
            <div>
              <div class="ct__phone" :class="{ bad: !!errors.phone }">
                <span class="ct__cc"><BaseFlagTr />+90</span>
                <input v-model="form.phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="5__ ___ ____" aria-label="Telefon numarası" :maxlength="13" @blur="validateField('phone')">
              </div>
              <p v-if="errors.phone" class="ct__err">{{ errors.phone }}</p>
            </div>
            <div class="ct__two">
              <div>
                <label class="ct__select" :class="{ bad: !!errors.topic }">
                  <span>Konu</span>
                  <select v-model="form.topic" @change="validateField('topic')"><option value="" disabled>Lütfen seçin</option><option v-for="t in topics" :key="t">{{ t }}</option></select>
                  <BaseIcon name="chevronDown" :size="20" />
                </label>
                <p v-if="errors.topic" class="ct__err">{{ errors.topic }}</p>
              </div>
              <div><BaseOutlinedInput v-model="form.pnr" label="PNR Numarası" :maxlength="6" :invalid="!!errors.pnr" @blur="validateField('pnr')" /><p v-if="errors.pnr" class="ct__err">{{ errors.pnr }}</p></div>
            </div>
            <div><BaseOutlinedInput v-model="form.message" label="Mesajınız" textarea :maxlength="1000" :invalid="!!errors.message" @blur="validateField('message')" /><p v-if="errors.message" class="ct__err">{{ errors.message }}</p></div>
            <div class="ct__consent">
              <p>Fırsatlar ve kampanyalar hakkında <NuxtLink to="/gizlilik-politikasi">Açık Rıza Metni</NuxtLink> kapsamında:</p>
              <BaseCheckbox v-model="form.mailOk">E-Posta almak istiyorum.</BaseCheckbox>
              <BaseCheckbox v-model="form.smsOk">SMS almak istiyorum.</BaseCheckbox>
            </div>
            <button type="submit" class="ct__btn" :disabled="sending">{{ sending ? 'Gönderiliyor…' : 'Gönder' }}</button>
          </form>
        </div>
      </div>
    </section>

    <section class="ct__help">
      <div class="container">
        <h2>Size Nasıl Yardımcı Olabiliriz?</h2>
        <div class="ct__tabs" role="tablist" aria-label="Ürün türü">
          <button v-for="t in types" :key="t" type="button" role="tab" :aria-selected="helpType === t" :class="{ on: helpType === t }" @click="helpType = t">
            <span class="ct__tabbox"><BaseIcon :name="productTypeIcons[t]" :size="28" /></span>{{ productTypeLabels[t] }}
          </button>
        </div>
        <div class="ct__qs">
          <NuxtLink v-for="q in helpQuestions[helpType]" :key="q" :to="{ path: '/sss', query: { kategori: faqGroups[helpType] } }" class="ct__q"><span>{{ q }}</span><BaseIcon name="chevronRight" :size="22" /></NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* turna.com /iletisim ölçüleri: üst bölüm #f5f5f9 24/40px; başlıklar 23px/600; kartlar 80px 10px köşe; form kutusu #f5f5f9 12px köşe */
.ct__top { background: var(--c-bg-soft); padding: 24px 0 40px; }
.ct__crumb { display: flex; align-items: center; gap: 4px; font-size: 14px; color: var(--c-text-soft); margin-bottom: 24px; }
.ct__crumb span { color: var(--c-text); font-weight: 600; }
.ct h1, .ct h2 { font-size: 23px; line-height: 30px; font-weight: 600; color: var(--c-text); }
.ct__lead, .ct__intro p, .ct__side p, .ct__info > p { margin-top: 8px; font-size: 16px; line-height: 21px; color: var(--c-text-soft); }
.ct__cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; margin-top: 24px; }
.ct__card { height: 80px; display: flex; align-items: center; justify-content: space-between; padding: 20px 24px; border: 0; border-radius: 10px; background: #fff; font-size: 18px; font-weight: 500; color: var(--c-text); text-align: left; }
.ct__card > span { display: flex; align-items: center; gap: 16px; }
.ct__card > span .icon { color: var(--c-primary); }
.ct__card:hover { box-shadow: 0 6px 16px rgba(20, 20, 20, 0.06); }
.ct__main { padding-top: 64px; padding-bottom: 72px; }
.ct__intro { margin-bottom: 32px; }
.ct__row { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
.ct__row--form { margin-top: 72px; }
.ct__art { aspect-ratio: 612 / 408; border-radius: 10px; overflow: hidden; background: var(--c-bg-soft); display: grid; place-items: center; padding: 16px; }
.ct__info { padding: 8px 0 8px 16px; }
.ct__info h3 { font-size: 20px; line-height: 26px; font-weight: 600; }
.ct__info ul { display: flex; flex-direction: column; gap: 24px; margin-top: 24px; }
.ct__info li { display: flex; gap: 16px; align-items: flex-start; }
.ct__info li > .icon { color: var(--c-primary); }
.ct__info li div { display: flex; flex-direction: column; }
.ct__info strong { font-size: 18px; line-height: 26px; font-weight: 600; }
.ct__info span { font-size: 16px; line-height: 21px; color: var(--c-text-soft); }
.ct__side h2 { max-width: 420px; }
.ct__side p { margin-top: 24px; }
.ct__formwrap { scroll-margin-top: 120px; }
.ct__form, .ct__sent { background: var(--c-bg-soft); border: 1px solid #e9e9ea; border-radius: 12px; padding: 16px; display: flex; flex-direction: column; gap: 16px; }
.ct__sent { align-items: center; text-align: center; padding: 32px 16px; color: var(--c-success); }
.ct__sent strong { color: var(--c-text); font-size: 18px; }
.ct__sent p { color: var(--c-text-soft); }
.ct__ftitle { font-size: 16px; font-weight: 600; }
.ct__two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.ct__err { margin-top: 4px; font-size: 13px; color: var(--c-danger); }
.ct__phone { display: flex; height: 56px; border: 1px solid #d1d5dc; border-radius: 8px; overflow: hidden; background: #fff; }
.ct__phone.bad { border-color: var(--c-danger); }
.ct__phone:focus-within { border-color: var(--c-primary); box-shadow: 0 0 0 1px var(--c-primary); }
.ct__cc { display: flex; align-items: center; gap: 8px; padding: 0 12px 0 14px; background: var(--c-bg-soft); font-size: 15px; font-weight: 500; }
.ct__cc svg { width: 22px; height: 22px; }
.ct__phone input { flex: 1; min-width: 0; border: 0; outline: none; padding: 14px; font-size: 16px; font-weight: 500; }
.ct__select { position: relative; display: block; height: 56px; border: 1px solid var(--c-border-strong); border-radius: 8px; background: #fff; }
.ct__select.bad { border-color: var(--c-danger); }
.ct__select span { position: absolute; left: 8px; top: -8px; padding: 0 8px; background: linear-gradient(var(--c-bg-soft) 50%, #fff 50%); font-size: 12px; line-height: 16px; color: var(--c-text); }
.ct__select select { appearance: none; width: 100%; height: 100%; border: 0; border-radius: 8px; background: transparent; padding: 10px 40px 10px 14px; font-size: 16px; font-weight: 500; color: var(--c-text); }
.ct__select select:invalid, .ct__select select:has(option[value='']:checked) { color: #9ca3af; }
.ct__select .icon { position: absolute; right: 14px; top: 17px; pointer-events: none; color: var(--c-text-soft); }
.ct__consent { display: flex; flex-direction: column; gap: 16px; font-size: 14px; }
.ct__consent a { text-decoration: underline; }
.ct__consent :deep(.cb) { font-size: 14px; gap: 12px; }
.ct__btn { height: 50px; border: 0; border-radius: 10px; background: var(--c-primary); color: #fff; font-size: 16px; font-weight: 500; }
.ct__btn:disabled { opacity: 0.7; }
.ct__btn--line { background: #fff; color: var(--c-primary); border: 1px solid var(--c-primary); padding: 0 24px; }
.ct__help { background: var(--c-bg-soft); padding: 60px 0; }
.ct__tabs { display: flex; gap: 32px; margin: 32px 0; overflow-x: auto; }
.ct__tabs button { display: flex; flex-direction: column; align-items: center; gap: 4px; border: 0; background: none; padding: 0; font-size: 16px; font-weight: 500; color: var(--c-text); min-width: 56px; }
.ct__tabbox { width: 56px; height: 56px; border-radius: 10px; display: grid; place-items: center; }
.ct__tabs button.on { color: var(--c-primary); }
.ct__tabs button.on .ct__tabbox { background: var(--c-primary); color: #fff; }
.ct__qs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.ct__q { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 72px; padding: 20px 24px; background: #fff; border-radius: 10px; font-size: 16px; font-weight: 500; color: var(--c-text); }
.ct__q:hover { box-shadow: 0 6px 16px rgba(20, 20, 20, 0.06); }
@media (max-width: 1023px) { .ct__cards, .ct__qs { grid-template-columns: 1fr; } .ct__row { grid-template-columns: 1fr; } .ct__row--form { margin-top: 48px; } }
@media (max-width: 575px) { .ct__two { grid-template-columns: 1fr; } .ct__tabs { gap: 16px; } }
</style>
