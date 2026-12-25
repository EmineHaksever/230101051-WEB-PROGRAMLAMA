<script setup lang="ts">
// SAYFA: Rezervasyon kontrol (CSR). turna.com'daki gibi Rezervasyon Numarası (PNR) + yolcu soyadı ile arama. Siparişler üyeye bağlı olduğundan (Firestore kuralları)
// sonuç yalnızca giriş yapmış kullanıcının kendi rezervasyonları içinde aranır.
import type { Order } from '~/types'

useSeoMeta({ title: 'Rezervasyon Kontrol', description: 'Rezervasyon numaranız ve yolcu soyadıyla seyahat ayrıntılarınızı görün.', robots: 'noindex' })
const route = useRoute()
const auth = useAuthStore()
const account = useAccountStore()
const ui = useUiStore()
const form = reactive({ pnr: '', surname: '' })
const { errors, validate, validateField } = useFormValidation(form, {
  pnr: [validators.required('Rezervasyon numarasını girin.'), (v) => /^[A-Z0-9]{6}$/i.test(String(v).trim()) || 'Rezervasyon numarası 6 karakterdir.'],
  surname: [validators.required('Soyadınızı girin.'), validators.name()]
})
type State = 'idle' | 'loading' | 'found' | 'notFound' | 'needLogin' | 'error'
const state = ref<State>('idle')
const result = ref<Order | null>(null)
const failure = ref('')

async function search(): Promise<void> {
  if (!validate()) return
  result.value = null
  await auth.waitUntilReady()
  if (!auth.isLoggedIn) {
    state.value = 'needLogin'
    return
  }
  state.value = 'loading'
  try {
    await account.loadOrders()
    const pnr = form.pnr.trim().toUpperCase()
    const surname = form.surname.trim().toLocaleLowerCase('tr-TR')
    // Pencerede seçilen ürün türü (?tur=); sayfadaki formda tür sorulmaz
    const type = route.query.tur
    result.value = account.orders.find((o) => o.pnr === pnr && (!type || o.items.some((i) => i.type === type)) && o.passengers.some((p) => p.lastName.trim().toLocaleLowerCase('tr-TR') === surname)) ?? null
    state.value = result.value ? 'found' : 'notFound'
  } catch (err) {
    failure.value = authErrorMessageOf(err)
    state.value = 'error'
  }
}
async function submit(): Promise<void> {
  await navigateTo({ query: { pnr: form.pnr.trim().toUpperCase(), soyad: form.surname.trim() } })
}
// Sorgu adresten gelir (pencere ya da paylaşılan bağlantı); adres değişince yeniden ara
watch(
  () => [route.query.pnr, route.query.soyad, route.query.tur],
  ([pnr, soyad]) => {
    form.pnr = typeof pnr === 'string' ? pnr : ''
    form.surname = typeof soyad === 'string' ? soyad : ''
    if (form.pnr && form.surname) void search()
  },
  { immediate: true }
)
// Giriş penceresinden sonra aramayı otomatik tekrarla
watch(() => auth.isLoggedIn, (now) => { if (now && state.value === 'needLogin') void search() })
</script>

<template>
  <div class="container section rk">
    <BreadcrumbTrail :items="[{ label: 'Rezervasyon Kontrol', to: '/rezervasyon-kontrol' }]" />
    <h1>Rezervasyon Kontrol</h1>
    <p class="muted">Rezervasyon numaranızı (PNR) ve yolcunun soyadını girin.</p>
    <form class="rk__form" novalidate @submit.prevent="submit">
      <FormField label="Rezervasyon Numarası (PNR)" for="rk-pnr" :error="errors.pnr" required>
        <BaseInput id="rk-pnr" v-model="form.pnr" :maxlength="6" icon="ticket" :invalid="!!errors.pnr" @blur="validateField('pnr')" />
      </FormField>
      <FormField label="Soyadı" for="rk-surname" :error="errors.surname" required>
        <BaseInput id="rk-surname" v-model="form.surname" autocomplete="family-name" icon="account" :invalid="!!errors.surname" @blur="validateField('surname')" />
      </FormField>
      <BaseButton type="submit" icon="search" :loading="state === 'loading'">Rezervasyonu bul</BaseButton>
    </form>

    <div class="rk__result" aria-live="polite">
      <BaseSkeleton v-if="state === 'loading'" height="120px" />
      <EmptyState v-else-if="state === 'needLogin'" icon="lock" title="Giriş yapmanız gerekiyor" text="Rezervasyonlar üyelik hesabınıza bağlıdır. Giriş yaptıktan sonra arama otomatik tekrarlanır.">
        <BaseButton @click="ui.openLogin()">Giriş yap</BaseButton>
      </EmptyState>
      <EmptyState v-else-if="state === 'notFound'" icon="search" title="Rezervasyon bulunamadı" text="Numarayı, soyadını ve seçtiğiniz ürün türünü kontrol edin. Demo hesabında örnek rezervasyonun numarası Seyahatlerim sayfasında görünür." action-label="Seyahatlerim" action-to="/hesabim/siparislerim" />
      <ErrorState v-else-if="state === 'error'" :message="failure" @retry="search" />
      <NuxtLink v-else-if="state === 'found' && result" :to="`/hesabim/siparislerim/${result.id}`" class="rk__card">
        <BaseIcon name="checkCircle" :size="32" />
        <div>
          <strong>{{ result.items[0]?.title }}</strong>
          <span class="muted">PNR {{ result.pnr }} · {{ formatDateTime(result.createdAt) }} · {{ orderStatusLabel(result.status) }}</span>
        </div>
        <BasePrice :value="result.total" />
      </NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.rk { max-width: 720px; }
.rk h1 { font-size: 28px; margin: 8px 0 6px; }
.rk__form { display: grid; grid-template-columns: 1fr 1.4fr auto; gap: 0 14px; align-items: start; margin-top: 20px; padding: 20px; border: 1px solid var(--c-border); border-radius: var(--radius); background: #fff; }
.rk__form :deep(.btn) { margin-top: 26px; }
.rk__result { margin-top: 20px; }
.rk__card { display: grid; grid-template-columns: auto 1fr auto; gap: 14px; align-items: center; padding: 16px; border: 1px solid var(--c-success); border-radius: var(--radius); background: #fff; color: inherit; text-decoration: none; }
.rk__card > svg { color: var(--c-success); }
.rk__card div { display: grid; gap: 4px; }
@media (max-width: 767px) { .rk__form { grid-template-columns: 1fr; } .rk__form :deep(.btn) { margin-top: 0; } }
</style>
