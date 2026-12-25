<script setup lang="ts">
// SAYFA: Rezervasyon 2. adım "Ek Hizmetler" (CSR). Bilet teslimatı, iade güvencesi, esnek değişiklik.
// Yönergedeki "kargo seçimi" adımının seyahat sitesindeki karşılığı (bilet teslim yöntemi).
definePageMeta({ layout: 'checkout', middleware: ['auth', 'cart-not-empty', 'checkout-step'] })
useSeoMeta({ title: 'Ek Hizmetler', robots: 'noindex' })
const checkout = useCheckoutStore()
const delivery = computed({ get: () => checkout.extras.delivery as string, set: (v: string) => { checkout.extras.delivery = v === 'email-sms' ? 'email-sms' : 'email' } })
watch(() => checkout.extras, () => checkout.save(), { deep: true })
async function next(): Promise<void> {
  checkout.completeStep('extras')
  await navigateTo('/odeme/onay')
}
</script>

<template>
  <div class="co">
    <div class="co__main">
      <section class="co__card">
        <h2>Bilet Teslimatı</h2>
        <p class="ex__hint">Biletiniz ve rezervasyon belgeniz nasıl gönderilsin?</p>
        <div class="ex__opts">
          <label class="ex__opt" :class="{ on: delivery === 'email' }">
            <BaseRadio v-model="delivery" value="email" name="delivery"><strong>E-posta</strong><span>Bilet PDF olarak e-postanıza gelir (benzetim).</span></BaseRadio>
            <b>Ücretsiz</b>
          </label>
          <label class="ex__opt" :class="{ on: delivery === 'email-sms' }">
            <BaseRadio v-model="delivery" value="email-sms" name="delivery"><strong>E-posta + SMS</strong><span>Rezervasyon kodu cep telefonunuza da gönderilir (benzetim).</span></BaseRadio>
            <b>+{{ formatPrice(EXTRA_PRICES.sms) }}</b>
          </label>
        </div>
      </section>

      <section class="co__card ex__offer" :class="{ on: checkout.extras.ticketProtection }">
        <span class="co__tag">Önerilen</span>
        <BaseIcon name="shield" :size="32" class="ex__ic" />
        <div class="ex__body">
          <h2>Planınız değişirse bilet ücretinin %90'ı iade</h2>
          <p class="ex__hint">Belgelenen hastalık, kaza gibi durumlarda iptal edilen biletin ücretinin %90'ı iade edilir (benzetim).</p>
          <BaseCheckbox v-model="checkout.extras.ticketProtection">Güvence ekle <strong>+{{ formatPrice(EXTRA_PRICES.ticketProtection) }}</strong> <span class="ex__muted">/ yolcu</span></BaseCheckbox>
        </div>
      </section>

      <section class="co__card ex__offer" :class="{ on: checkout.extras.flexibleChange }">
        <BaseIcon name="calendar" :size="32" class="ex__ic ex__ic--p" />
        <div class="ex__body">
          <h2>Esnek Değişiklik</h2>
          <p class="ex__hint">Kalkıştan 24 saat öncesine kadar bir kez ücretsiz tarih değişikliği.</p>
          <BaseCheckbox v-model="checkout.extras.flexibleChange">Esnek değişiklik ekle <strong>+{{ formatPrice(EXTRA_PRICES.flexibleChange) }}</strong></BaseCheckbox>
        </div>
      </section>
      <p class="ex__muted ex__pc">Ücretler {{ checkout.passengerCount }} yolcu için hesaplanır.</p>
    </div>
    <ReservationAside />
    <CheckoutBottomBar :total="checkout.grandTotal">
      <BaseButton to="/odeme" variant="ghost" icon="arrowLeft" class="co__back" aria-label="Geri"><span>Geri</span></BaseButton>
      <BaseButton size="lg" variant="purple" icon-right="arrowRight" @click="next">Ödemeye İlerle</BaseButton>
    </CheckoutBottomBar>
  </div>
</template>

<style scoped>
.ex__hint { font-size: 14px; color: var(--c-text-soft); margin: 4px 0 16px; }
.ex__muted { color: var(--c-text-soft); }
.ex__opts { display: flex; flex-direction: column; gap: 12px; }
.ex__opt { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 16px; border: 1px solid var(--c-border-strong); border-radius: 8px; cursor: pointer; }
.ex__opt.on { border-color: var(--c-purple); box-shadow: 0 0 0 1px var(--c-purple); }
.ex__opt strong { display: block; font-weight: 600; }
.ex__opt span { font-size: 13.5px; color: var(--c-text-soft); }
.ex__opt b { white-space: nowrap; font-weight: 600; }
.ex__offer { display: flex; gap: 16px; }
.ex__offer.on { border-color: var(--c-success); box-shadow: 0 0 0 1px var(--c-success); }
.ex__offer h2 { font-size: 18px; }
.ex__offer .ex__hint { margin-bottom: 12px; }
.ex__ic { color: var(--c-success); flex-shrink: 0; }
.ex__ic--p { color: var(--c-purple); }
.ex__pc { font-size: 13px; }
</style>
