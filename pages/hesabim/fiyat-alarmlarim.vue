<script setup lang="ts">
// SAYFA: Fiyat Alarmlarım (CSR). Alarmlar bu tarayıcıda saklanır; güncel fiyat API'deki en ucuz uçuştan okunur.
// Bildirim gönderilmez, hedefin altına inen rota sayfada işaretlenir. Uçuş sonuçlarındaki alarm düğmesi de buraya kaydeder.
import type { Paginated, PriceAlarm, Product } from '~/types'

useSeoMeta({ title: 'Fiyat Alarmlarım', robots: 'noindex' })
const store = useDemoAccountStore()
const toast = useToast()
const flights = ref<Product[]>([])
onMounted(async () => {
  void store.load()
  try {
    flights.value = (await apiFetch<Paginated<Product>>('/products', { type: 'flight', limit: 60, sort: 'price-asc' })).items
  } catch (err) {
    toast.error(apiErrorMessage(err))
  }
})
const cheapest = (from: string, to: string): Product | undefined =>
  flights.value.find((f) => cityName(f.from) === from && cityName(f.to) === to)
const reached = (a: PriceAlarm): boolean => (cheapest(a.from, a.to)?.price ?? Infinity) <= a.targetPrice
const cityOptions = (names: string[]): Array<{ value: string; label: string }> =>
  [...new Set(names)].sort((a, b) => a.localeCompare(b, 'tr')).map((c) => ({ value: c, label: c }))
const fromOptions = computed(() => cityOptions(flights.value.map((f) => cityName(f.from))))
const toOptions = computed(() => cityOptions(flights.value.filter((f) => cityName(f.from) === form.from).map((f) => cityName(f.to))))

const open = ref(false)
const form = reactive({ from: '', to: '', price: '' })
const { errors, validate, validateField, clearErrors } = useFormValidation(form, {
  from: [validators.required('Kalkış şehrini seçin.')],
  to: [validators.required('Varış şehrini seçin.')],
  price: [validators.required('Hedef fiyatı yazın.'), (v) => Number(v) >= 100 || 'En az 100 TL yazın.']
})
const price = computed({ get: () => form.price, set: (v: string) => { form.price = v.replace(/\D/g, '').slice(0, 6) } })
watch(() => form.from, () => { form.to = '' })
const current = computed(() => (form.from && form.to ? cheapest(form.from, form.to) : undefined))
function start(): void {
  Object.assign(form, { from: '', to: '', price: '' })
  clearErrors()
  open.value = true
}
function add(): void {
  if (!validate()) return
  store.saveAlarm(form.from, form.to, Number(form.price))
  open.value = false
  toast.success('Fiyat alarmı kaydedildi.')
}
function remove(id: string): void {
  store.removeAlarm(id)
  toast.info('Fiyat alarmı silindi.')
}
</script>

<template>
  <div class="acc">
    <header class="acc__head acc__head--row">
      <div>
        <h1>Fiyat Alarmlarım</h1>
        <p class="muted">Alarmlar bu tarayıcıda saklanır, bildirim gönderilmez.</p>
      </div>
      <BaseButton @click="start"><BaseIcon name="plus" :size="20" />Yeni alarm ekle</BaseButton>
    </header>
    <section class="acc__card">
      <EmptyState v-if="!store.alarms.length" icon="alarm" title="Kayıtlı fiyat alarmınız yok" text="Yeni alarm ekleyin ya da uçuş sonuçlarındaki alarm düğmesini açın." />
      <ul v-else class="fa">
        <li v-for="a in store.alarms" :key="a.id" :class="{ 'fa--off': !a.active }">
          <span class="fa__ico"><BaseIcon name="plane" :size="22" /></span>
          <div class="fa__txt">
            <strong>{{ a.from }} → {{ a.to }}</strong>
            <span>Hedef {{ formatPrice(a.targetPrice) }}<template v-if="cheapest(a.from, a.to)"> · En ucuz {{ formatPrice(cheapest(a.from, a.to)!.price) }}</template></span>
            <NuxtLink v-if="a.active && reached(a)" :to="flightPathForProduct(cheapest(a.from, a.to)!)">Hedefin altında, uçuşu gör</NuxtLink>
          </div>
          <button type="button" class="fa__sw" :class="{ on: a.active }" role="switch" :aria-checked="a.active" :aria-label="`${a.from} ${a.to} alarmı`" @click="store.toggleAlarm(a.id)"><span /></button>
          <button type="button" class="fa__del" :aria-label="`${a.from} ${a.to} alarmını sil`" @click="remove(a.id)"><BaseIcon name="trash" :size="20" /></button>
        </li>
      </ul>
    </section>
    <ModalShell :open="open" title="Yeni alarm ekle" @close="open = false">
      <form class="fa__form" novalidate @submit.prevent="add">
        <div>
          <BaseOutlinedSelect v-model="form.from" label="Nereden" :options="fromOptions" :invalid="!!errors.from" />
          <p v-if="errors.from" class="fa__err" role="alert">{{ errors.from }}</p>
        </div>
        <div>
          <BaseOutlinedSelect v-model="form.to" label="Nereye" :options="toOptions" :invalid="!!errors.to" />
          <p v-if="errors.to" class="fa__err" role="alert">{{ errors.to }}</p>
        </div>
        <div>
          <BaseOutlinedInput v-model="price" label="Hedef fiyat (TL)" type="tel" :invalid="!!errors.price" @blur="validateField('price')" />
          <p v-if="errors.price" class="fa__err" role="alert">{{ errors.price }}</p>
          <p v-else-if="current" class="fa__hint">Şu anki en ucuz bilet {{ formatPrice(current.price) }}</p>
        </div>
        <BaseButton type="submit">Alarmı kaydet</BaseButton>
      </form>
    </ModalShell>
  </div>
</template>

<style scoped>
.fa li { display: flex; align-items: center; gap: 14px; padding: 14px 0; }
.fa li + li { border-top: 1px solid var(--c-border); }
.fa__ico { display: grid; place-items: center; flex-shrink: 0; width: 44px; height: 44px; border-radius: 10px; background: #f2f2f9; color: var(--c-primary); }
.fa__txt { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.fa__txt strong { font-weight: 600; }
.fa__txt span { font-size: 14px; color: var(--c-text-soft); }
.fa__txt a { font-size: 14px; font-weight: 500; color: var(--c-success); }
.fa--off .fa__ico, .fa--off .fa__txt { opacity: 0.5; }
.fa__sw { flex-shrink: 0; width: 44px; height: 24px; padding: 2px; border: 0; border-radius: 12px; background: var(--c-border-strong); }
.fa__sw span { display: block; width: 20px; height: 20px; border-radius: 50%; background: #fff; transition: transform 0.15s ease; }
.fa__sw.on { background: var(--c-primary); }
.fa__sw.on span { transform: translateX(20px); }
.fa__del { display: grid; place-items: center; flex-shrink: 0; width: 40px; height: 40px; border: 0; border-radius: 8px; background: none; color: var(--c-danger); }
.fa__del:hover { background: var(--c-danger-light); }
.fa__form { display: grid; gap: 16px; }
.fa__err { margin-top: 4px; font-size: 12px; color: var(--c-danger); }
.fa__hint { margin-top: 4px; font-size: 13px; color: var(--c-text-soft); }
</style>
