<script setup lang="ts">
// SAYFA: Rezervasyon 1. adım "Yolcu Bilgileri" (CSR, checkout layout; turna.com rezervasyon sayfası düzeni).
// Solda: seçilen paket, İletişim Bilgileri, yolcu formları, Bagaj, "Planınız değişirse %90'ı iade" güvencesi
// ve fatura adresi (yönergedeki "adres" adımı). Sağda uçuş kartı + Ödeme Detayı, altta toplam ve "Devam Et".
// Middleware: giriş + sepet boş değil + adım sırası.
import type { Address, Passenger } from '~/types'

definePageMeta({ layout: 'checkout', middleware: ['auth', 'cart-not-empty', 'checkout-step'] })
useSeoMeta({ title: 'Yolcu Bilgileri', robots: 'noindex' })
const checkout = useCheckoutStore()
const cart = useCartStore()
const account = useAccountStore()
const auth = useAuthStore()
const ui = useUiStore()
const toast = useToast()
const { products } = useCartProducts()

checkout.restore()
checkout.syncPassengerCount()
if (!checkout.contact.email) checkout.contact.email = auth.profile?.email ?? auth.user?.email ?? ''
if (!checkout.contact.phone) checkout.contact.phone = auth.profile?.phone ?? ''
const first = checkout.passengers[0]
if (first && !first.firstName && auth.profile) {
  first.firstName = auth.profile.firstName
  first.lastName = auth.profile.lastName
}
watch(() => checkout.extras.ticketProtection, () => checkout.save())

const selectedAddressId = ref('')
const addressLoadError = ref('')
async function loadAddresses(): Promise<void> {
  addressLoadError.value = ''
  try {
    await account.loadAddresses()
    const match = account.addresses.find((a) => checkout.billingAddress && a.line === checkout.billingAddress.line && a.title === checkout.billingAddress.title)
    selectedAddressId.value = (match ?? account.defaultAddress)?.id ?? ''
  } catch (err) {
    addressLoadError.value = authErrorMessageOf(err)
  }
}
onMounted(loadAddresses)
watch(() => account.addresses.length, (n, old) => {
  if (n > (old ?? 0)) selectedAddressId.value = account.addresses[account.addresses.length - 1]?.id ?? selectedAddressId.value
})

type PassengerKey = 'firstName' | 'lastName' | 'gender' | 'birthDate' | 'tcNo'
const passengerRules: Record<PassengerKey, Array<(v: string, p: Passenger) => true | string>> = {
  firstName: [(v) => validators.required('Adı girin.')(v), (v) => validators.name()(v)],
  lastName: [(v) => validators.required('Soyadı girin.')(v), (v) => validators.name()(v)],
  gender: [(v) => validators.required('Cinsiyet seçin.')(v)],
  birthDate: [(v) => /^\d{4}-\d{2}-\d{2}$/.test(v) || 'Doğum tarihini seçin.', (v) => validators.pastDate()(v)],
  tcNo: [(v, p) => p.foreign || validators.required('T.C. Kimlik No girin.')(v), (v, p) => p.foreign || validators.tcNo()(v)]
}
const passengerErrors = ref<Array<Partial<Record<PassengerKey, string>>>>([])
const savePassenger = ref<boolean[]>([])
function checkPassenger(i: number, key: PassengerKey): boolean {
  const p = checkout.passengers[i]
  if (!p) return true
  const msg = passengerRules[key].map((rule) => rule(p[key] ?? '', p)).find((r) => r !== true)
  const row = { ...(passengerErrors.value[i] ?? {}) }
  if (typeof msg === 'string') row[key] = msg
  else delete row[key]
  passengerErrors.value[i] = row
  return typeof msg !== 'string'
}

// Telefon +90 önekiyle girilir; store'da 05XX biçiminde tutulur
const contactForm = checkout.contact
const phoneLocal = computed({
  get: () => contactForm.phone.replace(/^0/, ''),
  set: (v: string) => { contactForm.phone = v ? `0${v.replace(/\D/g, '').replace(/^0/, '')}` : '' }
})
const { errors: contactErrors, validate: validateContact, validateField: validateContactField } = useFormValidation(contactForm, {
  email: [validators.required('E-posta adresi girin.'), validators.email()],
  phone: [validators.required('Telefon girin.'), validators.phone('Telefon 5XX XXX XX XX biçiminde olmalı.')]
})
const addressError = ref('')

const flightItems = computed(() => cart.items.filter((i) => i.type === 'flight'))
const baggage = computed(() => {
  const item = flightItems.value[0]
  const feats = item ? products.value[item.productId]?.variants.find((v) => v.id === item.variantId)?.features ?? [] : []
  return { cabin: feats.find((f) => /kabin/i.test(f)) ?? '8 kg kabin bagajı', hold: feats.find((f) => /kg/.test(f) && !/kabin/i.test(f)) ?? '' }
})
function changePath(productId: string): string {
  const p = products.value[productId]
  return p ? flightPathForProduct(p) : '/sepet'
}

function toInput(a: Address): Omit<Address, 'id' | 'userId'> {
  const { id: _id, userId: _uid, ...rest } = a
  return rest
}
async function next(): Promise<void> {
  const keys: PassengerKey[] = ['firstName', 'lastName', 'birthDate', 'tcNo', 'gender']
  const passengersOk = checkout.passengers.map((_, i) => keys.map((k) => checkPassenger(i, k)).every(Boolean)).every(Boolean)
  const contactOk = validateContact()
  const address = account.addresses.find((a) => a.id === selectedAddressId.value)
  addressError.value = address ? '' : 'Fatura adresi seçin ya da yeni adres ekleyin.'
  if (!passengersOk || !contactOk || !address) {
    toast.error('Lütfen işaretli alanları düzeltin.')
    return
  }
  // "Yolcu Listeme Ekle": işaretli yolcular bu tarayıcıda hatırlanır (sonraki rezervasyonda formu doldurmak için)
  const toSave = checkout.passengers.filter((_, i) => savePassenger.value[i])
  if (toSave.length) {
    try {
      const prev = JSON.parse(localStorage.getItem('turna-nuxt:saved-passengers') ?? '[]') as Passenger[]
      localStorage.setItem('turna-nuxt:saved-passengers', JSON.stringify([...prev, ...toSave.map((p) => ({ ...p, tcNo: '' }))].slice(-10)))
    } catch { /* depolama kapalıysa atlanır */ }
  }
  checkout.billingAddress = toInput(address)
  checkout.completeStep('info')
  await navigateTo('/odeme/ekstralar')
}
</script>

<template>
  <div class="co">
    <div class="co__main">
      <PackageSummaryCard v-for="item in cart.items" :key="item.id" :item="item" :product="products[item.productId]" :change-to="item.type === 'flight' ? changePath(item.productId) : '/sepet'" />

      <section class="co__card rz__card">
        <h2>İletişim Bilgileri</h2>
        <p class="rz__hint">Rezervasyon bilgileriniz bu e-posta adresine ve telefon numarasına gönderilecektir (benzetim: bu projede gönderim yapılmaz).</p>
        <div class="rz__grid">
          <div><BaseOutlinedInput v-model="contactForm.email" label="E-posta" type="email" autocomplete="email" :invalid="!!contactErrors.email" @blur="validateContactField('email')" /><p v-if="contactErrors.email" class="rz__err">{{ contactErrors.email }}</p></div>
          <div>
            <div class="rz__phone" :class="{ bad: !!contactErrors.phone }">
              <span class="rz__cc"><BaseFlagTr />+90</span>
              <BaseOutlinedInput v-model="phoneLocal" label="Cep Telefonu" type="tel" autocomplete="tel-national" :maxlength="10" :invalid="!!contactErrors.phone" @blur="validateContactField('phone')" />
            </div>
            <p v-if="contactErrors.phone" class="rz__err">{{ contactErrors.phone }}</p>
          </div>
        </div>
      </section>

      <section class="co__card rz__card">
        <h2>Yolcu Bilgileri</h2>
        <p class="rz__hint">Bilgiler kimlikte yazdığı gibi olmalıdır. Test için geçerli bir T.C. Kimlik No: 10000000146</p>
        <PassengerFields v-for="(p, i) in checkout.passengers" :key="i" :model-value="p" v-model:save="savePassenger[i]" :index="i" :errors="passengerErrors[i]" @check="(k) => checkPassenger(i, k)" />
      </section>

      <section v-if="flightItems.length" class="co__card rz__card">
        <h2>Bagaj</h2>
        <div class="rz__bags">
          <div class="rz__bag"><span class="rz__bagicon"><BaseIcon name="order" :size="22" /></span><div><strong>Kabin Bagajı</strong><p>{{ baggage.cabin }} · Pakete Dahil</p></div></div>
          <div class="rz__bag"><span class="rz__bagicon"><BaseIcon name="order" :size="22" /></span><div><strong>Bagaj</strong><p>{{ baggage.hold ? `1 x ${baggage.hold.replace(/ bagaj/i, '')} · Pakete Dahil` : 'Pakete dahil değil' }}</p></div></div>
        </div>
        <p class="rz__hint rz__hint--sm">Daha fazla bagaj hakkı için paketinizi değiştirebilirsiniz.</p>
      </section>

      <section class="co__card rz__card rz__protect" :class="{ on: checkout.extras.ticketProtection }">
        <span class="co__tag">Önerilen</span>
        <div class="rz__protect-in">
          <BaseIcon name="shield" :size="32" />
          <div>
            <h2>Planınız değişirse bilet ücretinin %90'ı iade</h2>
            <p class="rz__hint">Belgelenen hastalık, kaza gibi durumlarda biletinizi iptal ettiğinizde ücretin %90'ı iade edilir (benzetim).</p>
            <BaseCheckbox v-model="checkout.extras.ticketProtection">Güvence ekle <strong>+{{ formatPrice(EXTRA_PRICES.ticketProtection) }}</strong> <span class="rz__muted">/ yolcu</span></BaseCheckbox>
          </div>
        </div>
      </section>

      <section class="co__card rz__card">
        <div class="rz__head"><h2>Fatura Bilgileri</h2><button type="button" class="rz__link" @click="ui.openAddressModal()"><BaseIcon name="plus" :size="18" />Yeni adres</button></div>
        <ErrorState v-if="addressLoadError" :message="addressLoadError" @retry="loadAddresses" />
        <div v-else-if="account.loading && !account.addresses.length"><BaseSkeleton height="110px" /></div>
        <EmptyState v-else-if="!account.addresses.length" icon="home" title="Kayıtlı adresiniz yok" text="Fatura için bir adres ekleyin." action-label="Adres ekle" @action="ui.openAddressModal()" />
        <div v-else class="rz__addresses">
          <AddressCard v-for="a in account.addresses" :key="a.id" :address="a" selectable :selected="a.id === selectedAddressId" @select="selectedAddressId = a.id; addressError = ''" />
        </div>
        <p v-if="addressError" class="rz__err" role="alert">{{ addressError }}</p>
      </section>
    </div>
    <ReservationAside />
    <CheckoutBottomBar :total="checkout.grandTotal">
      <BaseButton size="lg" variant="purple" icon-right="arrowRight" @click="next">Devam Et</BaseButton>
    </CheckoutBottomBar>
  </div>
</template>

<style scoped>
.rz__hint { font-size: 14px; color: var(--c-text-soft); margin: 4px 0 20px; }
.rz__hint--sm { margin: 12px 0 0; font-size: 13px; }
.rz__muted { color: var(--c-text-soft); }
.rz__grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.rz__phone { display: grid; grid-template-columns: 96px 1fr; gap: 8px; }
.rz__cc { height: 56px; border: 1px solid var(--c-border-strong); border-radius: 8px; display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 16px; }
.rz__cc svg { width: 20px; height: 20px; }
.rz__err { color: var(--c-danger); font-size: 12px; margin-top: 4px; }
.rz__bags { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 16px; }
.rz__bag { display: flex; gap: 12px; align-items: center; padding: 14px 16px; border: 1px solid var(--c-border); border-radius: 8px; }
.rz__bag strong { font-size: 15px; font-weight: 600; }
.rz__bag p { font-size: 13.5px; color: var(--c-text-soft); }
.rz__bagicon { width: 40px; height: 40px; border-radius: 50%; background: var(--c-purple-light); color: var(--c-purple); display: grid; place-items: center; flex-shrink: 0; }
.rz__protect { border-color: #b6e3c7; }
.rz__protect.on { border-color: var(--c-success); box-shadow: 0 0 0 1px var(--c-success); }
.rz__protect-in { display: flex; gap: 16px; }
.rz__protect-in > .icon { color: var(--c-success); flex-shrink: 0; }
.rz__protect h2 { font-size: 18px; }
.rz__protect .rz__hint { margin-bottom: 12px; }
.rz__head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.rz__link { display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; padding: 0; color: var(--c-purple); font-weight: 600; font-size: 14px; }
.rz__addresses { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.rz__addresses > * { cursor: pointer; }
@media (max-width: 575px) { .rz__grid, .rz__bags, .rz__addresses { grid-template-columns: 1fr; } .rz__card { padding: 18px; } }
</style>
