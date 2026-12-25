<script setup lang="ts">
// SAYFA: Rezervasyon 3. adım "Ödeme" (CSR). Bilgilerin özeti ve benzetim ödeme. Kart bilgisi istenmez
// (AGENTS.md: kart numarası alan form eklenmez); onaylanınca sipariş arka uca (Firestore/demo) yazılır.
definePageMeta({ layout: 'checkout', middleware: ['auth', 'cart-not-empty', 'checkout-step'] })
useSeoMeta({ title: 'Ödeme', robots: 'noindex' })
const checkout = useCheckoutStore()
const auth = useAuthStore()
const toast = useToast()
const form = reactive({ consent: false })
const { errors, validate } = useFormValidation(form, { consent: [validators.checked('Devam etmek için ön bilgilendirme metnini onaylayın.')] })
const processing = ref(false)
const genderLabel = (g: string): string => (g === 'kadin' ? 'Kadın' : g === 'erkek' ? 'Erkek' : '')

async function pay(): Promise<void> {
  if (!validate() || !auth.user) return
  processing.value = true
  try {
    // Gerçek ödeme yok: bankaya gidiyormuş gibi kısa bir bekleme
    await new Promise((r) => setTimeout(r, 1200))
    const order = await checkout.placeOrder(auth.user.uid)
    toast.success('Ödeme tamamlandı, rezervasyonunuz oluşturuldu.')
    await navigateTo(`/siparis/${order.id}`)
  } catch (err) {
    toast.error(authErrorMessageOf(err))
  } finally {
    processing.value = false
  }
}
</script>

<template>
  <div class="co">
    <div class="co__main">
      <section class="co__card pay__card">
        <div class="pay__head"><h2>Yolcular</h2><NuxtLink to="/odeme" class="pay__edit">Düzenle</NuxtLink></div>
        <ul class="pay__list">
          <li v-for="(p, i) in checkout.passengers" :key="i">
            <span class="pay__num">{{ i + 1 }}</span>
            <div><strong>{{ p.firstName }} {{ p.lastName }}</strong><small>Yetişkin · {{ genderLabel(p.gender) }} · {{ formatDate(p.birthDate) }}{{ p.foreign ? ' · T.C. vatandaşı değil' : '' }}</small></div>
          </li>
        </ul>
      </section>
      <section class="co__card pay__card">
        <div class="pay__head"><h2>İletişim ve Fatura</h2><NuxtLink to="/odeme" class="pay__edit">Düzenle</NuxtLink></div>
        <p>{{ checkout.contact.email }} · +90 {{ checkout.contact.phone.replace(/^0/, '') }}</p>
        <p v-if="checkout.billingAddress" class="pay__muted">{{ checkout.billingAddress.fullName }}, {{ checkout.billingAddress.line }}, {{ checkout.billingAddress.district }} / {{ checkout.billingAddress.city }}</p>
      </section>
      <section class="co__card pay__card">
        <h2>Ödeme</h2>
        <div class="pay__demo">
          <BaseIcon name="shield" :size="28" />
          <div>
            <strong>Demo ödeme</strong>
            <p>Bu bir ders projesidir. Kart numarası istenmez ve hiçbir ücret alınmaz. "Ödemeyi Tamamla"ya basınca rezervasyon yalnızca hesabınıza kaydedilir.</p>
          </div>
        </div>
        <BaseCheckbox v-model="form.consent" :invalid="!!errors.consent"><NuxtLink to="/iade-ve-degisim-kosullari" target="_blank" class="pay__link">Ön bilgilendirme formu</NuxtLink> ve <NuxtLink to="/kullanim-kosullari" target="_blank" class="pay__link">mesafeli satış sözleşmesini</NuxtLink> okudum, onaylıyorum.</BaseCheckbox>
        <p v-if="errors.consent" class="pay__err" role="alert">{{ errors.consent }}</p>
      </section>
    </div>
    <ReservationAside />
    <CheckoutBottomBar :total="checkout.grandTotal">
      <BaseButton to="/odeme/ekstralar" variant="ghost" icon="arrowLeft" class="co__back" aria-label="Geri"><span>Geri</span></BaseButton>
      <BaseButton size="lg" variant="purple" icon="lock" :loading="processing" @click="pay">Ödemeyi Tamamla</BaseButton>
    </CheckoutBottomBar>
  </div>
</template>

<style scoped>
.pay__card { display: flex; flex-direction: column; gap: 12px; }
.pay__head { display: flex; justify-content: space-between; align-items: center; }
.pay__edit, .pay__link { color: var(--c-purple); font-weight: 600; font-size: 14px; }
.pay__muted { color: var(--c-text-soft); font-size: 14px; }
.pay__list { display: flex; flex-direction: column; gap: 12px; }
.pay__list li { display: flex; gap: 12px; align-items: center; }
.pay__list small { display: block; font-size: 13px; color: var(--c-text-soft); }
.pay__num { width: 28px; height: 28px; border-radius: 50%; background: var(--c-purple-light); color: var(--c-purple); display: grid; place-items: center; font-weight: 600; font-size: 13px; }
.pay__demo { display: flex; gap: 12px; padding: 16px; border-radius: 8px; background: var(--c-success-light); color: var(--c-success); }
.pay__demo p { font-size: 13.5px; margin-top: 2px; color: var(--c-text-soft); }
.pay__demo strong { color: var(--c-text); }
.pay__err { color: var(--c-danger); font-size: 12.5px; }
</style>
