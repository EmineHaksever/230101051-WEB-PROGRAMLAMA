<script setup lang="ts">
// ORGANİZMA: Arama alanı. Her ürün türünün kutusu turna.com'daki ölçü ve sırayla çizilir:
//  Uçak:    Tek Yön / Gidiş Dönüş / Çoklu Uçuş · Nereden ⇄ Nereye | Gidiş Tarihi + Dönüş Ekle · Yolcu ve Sınıf · Ucuz Bilet Ara
//  Otel:    Şehir, İlçe, Tema veya Otel Adı | Giriş Tarihi · Çıkış Tarihi · Konuk Sayısı · Otel Ara
//  Otobüs:  Nereden ⇄ Nereye | Gidiş Tarihi + Bugün/Yarın · Otobüs Bileti Al
//  Araç:    Alış Yeri | Alış tarihi + saat | Bırakış tarihi + saat · Ucuz Araç Bul (+ farklı yere bırakma, sürücü yaşı)
//  Feribot: Tek Yön / Gidiş-Dönüş · Nereden ⇄ Nereye | Gidiş Tarihi + Dönüş Ekle · Yolcular · Feribot Bileti Al
// Yer kutuları öneri listesi (PlaceDropdown), tarihler iki aylık takvim (CalendarPanel), kişi sayısı PassengerPicker açar.
// `compact`: kampanya sayfasındaki sade bant (başlık ve sekmeler yok). Gönderilince /arama sayfasına gider.
import type { PassengerRow, ProductType } from '~/types'
import type { PlaceOption } from '~/utils/places'

const props = withDefaults(defineProps<{ initialFrom?: string; initialTo?: string; initialType?: ProductType; title?: string; compact?: boolean }>(), {
  initialType: 'flight', title: 'Fırsatlara Seyahat\nDünyası', compact: false
})
const type = computed(() => props.initialType)
type Trip = 'oneWay' | 'roundTrip' | 'multi'
type Panel = 'from' | 'to' | 'drop' | 'date' | 'ret' | 'people' | null

const root = ref<HTMLElement | null>(null)
const toField = ref<{ focus: () => void } | null>(null)
const open = ref<Panel>(null)
const trip = ref<Trip>('oneWay')
const form = reactive({
  from: props.initialFrom ?? '', to: props.initialTo ?? '', drop: '', date: '', returnDate: '',
  directOnly: false, dropElsewhere: false, pickTime: '10:00', dropTime: '10:00', driverAge: '30-65'
})
const fromCity = ref(props.initialFrom ?? '')
const toCity = ref(props.initialTo ?? '')
const today = ref('')
const error = ref('')

// Kişi sayıları ürün türüne göre
const counts = ref<Record<string, number>>({ adult: 1 })
const cabin = ref('Ekonomi')
const paxRows = computed<PassengerRow[]>(() => {
  if (type.value === 'hotel') return [{ key: 'adult', label: 'Yetişkin', min: 1, max: 8 }, { key: 'child', label: 'Çocuk', sub: '0-17 yaş', min: 0, max: 4 }]
  if (type.value === 'ferry') return [{ key: 'adult', label: 'Yetişkin', min: 1, max: 9 }, { key: 'child', label: 'Çocuk', sub: '2-11', min: 0, max: 8 }, { key: 'infant', label: 'Bebek', sub: '2 yaş altı', min: 0, max: 4 }]
  return [
    { key: 'adult', label: 'Yetişkin', min: 1, max: 9 }, { key: 'student', label: 'Öğrenci', sub: '18-24', min: 0, max: 9 },
    { key: 'child', label: 'Çocuk', sub: '2-11', min: 0, max: 8 }, { key: 'infant', label: 'Bebek', sub: '2 yaş altı', min: 0, max: 4 }
  ]
})
const totalPax = computed(() => Object.values(counts.value).reduce((a, b) => a + b, 0))
const peopleText = computed(() => {
  if (type.value === 'hotel') return `${counts.value.adult ?? 2} Yetişkin${counts.value.child ? `, ${counts.value.child} Çocuk` : ''}`
  if (type.value === 'ferry') return `${totalPax.value} Yolcu`
  return `${totalPax.value} Yolcu, ${cabin.value}`
})

const isoAdd = (base: string, days: number): string => {
  const d = new Date(`${base}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}
function reset(): void {
  open.value = null
  error.value = ''
  trip.value = 'oneWay'
  counts.value = Object.fromEntries(paxRows.value.map((r) => [r.key, r.key === 'adult' ? (type.value === 'hotel' ? 2 : 1) : 0]))
  if (!today.value) return
  // Turna'daki varsayılan tarihler: otobüste bugün, diğerlerinde yarın; otel ve araçta dönüş 3 gün sonra
  form.date = type.value === 'bus' ? today.value : isoAdd(today.value, 1)
  form.returnDate = type.value === 'hotel' || type.value === 'car' ? isoAdd(today.value, 4) : ''
}
// Sunucuda da aynı başlangıç sayıları (ör. otelde "2 Yetişkin") yazılsın
counts.value = Object.fromEntries(paxRows.value.map((r) => [r.key, r.key === 'adult' ? (type.value === 'hotel' ? 2 : 1) : 0]))
onMounted(() => {
  // Tarih yalnızca tarayıcıda hesaplanır (sunucu ile istemci aynı HTML'i üretsin diye)
  today.value = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' })
  reset()
  if (type.value === 'flight') { form.from = 'İstanbul - Tüm Havalimanları (IST)'; fromCity.value = 'İstanbul' }
  document.addEventListener('mousedown', onOutside)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onOutside)
  document.removeEventListener('keydown', onKey)
})
watch(type, reset)
function onOutside(e: MouseEvent): void {
  if (root.value && !root.value.contains(e.target as Node)) open.value = null
}
function onKey(e: KeyboardEvent): void {
  if (e.key === 'Escape') open.value = null
}

// Kutu metinleri ve düğmeler
const labels = computed(() => {
  switch (type.value) {
    case 'hotel': return { button: 'Otel Ara', date: 'Giriş Tarihi', ret: 'Çıkış Tarihi', people: 'Konuk Sayısı' }
    case 'bus': return { button: 'Otobüs Bileti Al', date: 'Gidiş Tarihi', ret: '', people: '' }
    case 'car': return { button: 'Ucuz Araç Bul', date: 'Alış tarihi', ret: 'Bırakış tarihi', people: '' }
    case 'ferry': return { button: 'Feribot Bileti Al', date: 'Gidiş Tarihi', ret: 'Dönüş Tarihi', people: 'Yolcular' }
    default: return { button: 'Ucuz Bilet Ara', date: 'Gidiş Tarihi', ret: 'Dönüş Tarihi', people: 'Yolcu ve Sınıf' }
  }
})
const hasTrip = computed(() => type.value === 'flight' || type.value === 'ferry')
const showReturn = computed(() => type.value === 'hotel' || type.value === 'car' || (hasTrip.value && trip.value === 'roundTrip'))
watch(trip, (t) => { if (t !== 'roundTrip' && hasTrip.value) form.returnDate = '' })
const tripOptions = computed<Array<[Trip, string]>>(() =>
  type.value === 'flight' ? [['oneWay', 'Tek Yön'], ['roundTrip', 'Gidiş Dönüş'], ['multi', 'Çoklu Uçuş']] : [['oneWay', 'Tek Yön'], ['roundTrip', 'Gidiş-Dönüş']]
)

// Öneri listesi
const popular = computed(() => popularPlaceNames[type.value])
const featured = computed(() => (type.value === 'flight' ? airports.filter((a) => a.kind === 'airport' && a.city === 'İstanbul') : []))
function resultsFor(text: string, city: string): PlaceOption[] {
  // Listeden seçilmiş bir yer kutudaysa öneri listesi boş hâliyle (popülerler) açılır
  return city ? [] : searchPlaces(type.value, text)
}
function queryFor(text: string, city: string): string {
  return city ? '' : text
}
function choose(which: 'from' | 'to' | 'drop', p: PlaceOption): void {
  form[which] = p.label
  if (which === 'from') fromCity.value = p.city
  else if (which === 'to') toCity.value = p.city
  error.value = ''
  if (which === 'from' && type.value !== 'hotel' && type.value !== 'car') {
    open.value = 'to'
    nextTick(() => toField.value?.focus())
  } else {
    ;(document.activeElement as HTMLElement | null)?.blur()
    open.value = type.value === 'car' && which === 'from' && form.dropElsewhere ? 'drop' : 'date'
  }
}
function pickCity(which: 'from' | 'to' | 'drop', city: string): void {
  choose(which, placeForCity(type.value, city))
}
function typed(which: 'from' | 'to'): void {
  if (which === 'from') fromCity.value = ''
  else toCity.value = ''
}
function swap(): void {
  ;[form.from, form.to] = [form.to, form.from]
  ;[fromCity.value, toCity.value] = [toCity.value, fromCity.value]
}

// Tarihler
function prettyDate(iso: string, comma = true): string {
  if (!iso) return ''
  const d = new Date(`${iso}T12:00:00Z`)
  const day = d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', timeZone: 'UTC' })
  const wd = d.toLocaleDateString('tr-TR', { weekday: 'short', timeZone: 'UTC' })
  return comma ? `${day}, ${wd}` : `${day} ${wd}`
}
function setDate(v: string): void {
  form.date = v
  if (form.returnDate && form.returnDate <= v) form.returnDate = isoAdd(v, 1)
  open.value = showReturn.value ? 'ret' : null
}
function setReturn(v: string): void {
  form.returnDate = v
  open.value = null
}
function addReturn(): void {
  trip.value = 'roundTrip'
  open.value = 'ret'
}
function toggle(p: Exclude<Panel, null>): void {
  open.value = open.value === p ? null : p
}
const timeOptions = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)
const ageOptions = ['18-21', '22-25', '26-29', '30-65', '65+']

async function submit(): Promise<void> {
  open.value = null
  const cityOf = (text: string, city: string): string => (city || text.split(' - ')[0] || '').trim()
  const from = cityOf(form.from, fromCity.value)
  const to = cityOf(form.to, toCity.value)
  const single = type.value === 'hotel' || type.value === 'car'
  if (single && from.length < 2) {
    error.value = 'Lütfen bir yer seçin.'
    return
  }
  if (!single && !to) {
    error.value = 'Lütfen varış noktasını seçin.'
    open.value = 'to'
    nextTick(() => toField.value?.focus())
    return
  }
  if (showReturn.value && form.returnDate && form.returnDate < form.date) {
    error.value = 'Dönüş tarihi gidiş tarihinden önce olamaz.'
    return
  }
  // Uçuş araması turna.com'daki gibi kendi sonuç sayfasına gider: /ucak-bileti/tek-yon/{nereden}-{nereye}/{tarih}
  if (type.value === 'flight') {
    const date = form.date || (today.value ? isoAdd(today.value, 1) : new Date().toISOString().slice(0, 10))
    const query: Record<string, string> = { adult: String(Math.max(1, totalPax.value)) }
    if (form.directOnly) query.aktarma = 'direkt'
    await navigateTo({ path: flightSearchPath(placeSlugFromText(form.from), placeSlugFromText(form.to), date), query })
    return
  }
  const q = (single ? [from] : [from, to]).filter(Boolean).join(' ')
  const query: Record<string, string> = { q, type: type.value }
  await navigateTo({ path: '/arama', query })
}
</script>

<template>
  <section ref="root" class="hs" :class="[`hs--${type}`, { 'hs--compact': compact }]">
    <div v-if="!compact" class="hs__head">
      <h1 class="hs__title">{{ title }}</h1>
      <ProductTypeTabs :active="type" />
    </div>

    <div v-if="hasTrip && !compact" class="hs__trip" role="radiogroup" aria-label="Yolculuk türü">
      <button v-for="[v, l] in tripOptions" :key="v" type="button" role="radio" :aria-checked="trip === v" :class="{ on: trip === v }" @click="trip = v">
        <span class="hs__radio" />{{ l }}
      </button>
    </div>

    <form class="hs__form" novalidate @submit.prevent="submit">
      <div class="hs__bar">
        <!-- Yer kutuları -->
        <div class="hs__places">
          <template v-if="type === 'hotel' || type === 'car'">
            <div class="hs__cell hs__cell--place">
              <BaseFloatInput v-model="form.from" :label="type === 'hotel' ? 'Şehir, İlçe, Tema veya Otel Adı' : 'Alış Yeri'" placeholder="Şehir veya havalimanı" @focus="open = 'from'" @update:model-value="typed('from')" />
              <PlaceDropdown v-if="open === 'from'" :query="queryFor(form.from, fromCity)" :results="resultsFor(form.from, fromCity)" :popular="popular" @select="choose('from', $event)" @pick-city="pickCity('from', $event)" />
            </div>
            <div v-if="type === 'car' && form.dropElsewhere" class="hs__cell hs__cell--place">
              <BaseFloatInput v-model="form.drop" label="Bırakış Yeri" placeholder="Şehir veya havalimanı" @focus="open = 'drop'" />
              <PlaceDropdown v-if="open === 'drop'" :query="form.drop" :results="resultsFor(form.drop, '')" :popular="popular" @select="choose('drop', $event)" @pick-city="pickCity('drop', $event)" />
            </div>
          </template>
          <template v-else>
            <div class="hs__cell hs__cell--place">
              <BaseFloatInput v-model="form.from" :label="type === 'ferry' ? 'Nereden' : 'Nereden?'" placeholder="Şehir, Ülke veya Havaalanı" @focus="open = 'from'" @update:model-value="typed('from')" />
              <PlaceDropdown v-if="open === 'from'" :query="queryFor(form.from, fromCity)" :results="resultsFor(form.from, fromCity)" :featured="featured" :popular="popular" @select="choose('from', $event)" @pick-city="pickCity('from', $event)" />
            </div>
            <button type="button" class="hs__swap" aria-label="Kalkış ve varış yerini değiştir" @click="swap"><BaseIcon name="swap" :size="20" /></button>
            <div class="hs__cell hs__cell--place">
              <BaseFloatInput ref="toField" v-model="form.to" :label="type === 'ferry' ? 'Nereye' : 'Nereye?'" placeholder="Şehir, Ülke veya Havaalanı" @focus="open = 'to'" @update:model-value="typed('to')" />
              <PlaceDropdown v-if="open === 'to'" :query="queryFor(form.to, toCity)" :results="resultsFor(form.to, toCity)" :featured="featured" :popular="popular" @select="choose('to', $event)" @pick-city="pickCity('to', $event)" />
            </div>
          </template>
        </div>

        <!-- Tarihler -->
        <div class="hs__dates">
          <button type="button" class="hs__date" :class="{ 'is-open': open === 'date' }" @click="toggle('date')">
            <span>{{ labels.date }}</span><strong>{{ prettyDate(form.date, type !== 'bus') || 'Tarih seçin' }}</strong>
          </button>
          <div v-if="type === 'bus'" class="hs__chips">
            <button type="button" :class="{ on: !!today && form.date === today }" @click="form.date = today">Bugün</button>
            <button type="button" :class="{ on: !!today && form.date === isoAdd(today, 1) }" @click="form.date = isoAdd(today, 1)">Yarın</button>
          </div>
          <template v-else-if="type === 'car'">
            <label class="hs__time"><span class="sr-only">Alış saati</span><strong>{{ form.pickTime }}</strong><BaseIcon name="chevronDown" :size="18" /><select v-model="form.pickTime"><option v-for="t in timeOptions" :key="t">{{ t }}</option></select></label>
            <span class="hs__sep" />
            <button type="button" class="hs__date" :class="{ 'is-open': open === 'ret' }" @click="toggle('ret')">
              <span>{{ labels.ret }}</span><strong>{{ prettyDate(form.returnDate) || 'Tarih seçin' }}</strong>
            </button>
            <label class="hs__time"><span class="sr-only">Bırakış saati</span><strong>{{ form.dropTime }}</strong><BaseIcon name="chevronDown" :size="18" /><select v-model="form.dropTime"><option v-for="t in timeOptions" :key="t">{{ t }}</option></select></label>
          </template>
          <template v-else>
            <span class="hs__cal" aria-hidden="true"><span><BaseIcon name="calendar" :size="22" /></span></span>
            <button v-if="showReturn" type="button" class="hs__date hs__date--ret" :class="{ 'is-open': open === 'ret' }" @click="toggle('ret')">
              <span>{{ labels.ret }}</span><strong>{{ prettyDate(form.returnDate) || 'Tarih seçin' }}</strong>
            </button>
            <button v-else type="button" class="hs__addret" @click="addReturn"><BaseIcon name="plus" :size="20" />Dönüş Ekle</button>
          </template>
          <CalendarPanel v-if="open === 'date' && today" class="hs__calpop" :model-value="form.date" :today="today" @update:model-value="setDate" />
          <CalendarPanel v-if="open === 'ret' && today" class="hs__calpop" :model-value="form.returnDate" :today="today" :min="form.date" :range-start="form.date" @update:model-value="setReturn" />
        </div>
      </div>

      <div v-if="labels.people" class="hs__people">
        <button type="button" class="hs__peoplebtn" :class="{ 'is-open': open === 'people' }" @click="toggle('people')">
          <span>{{ labels.people }}</span><strong>{{ peopleText }}</strong>
        </button>
        <PassengerPicker v-if="open === 'people'" v-model:counts="counts" v-model:cabin="cabin" :rows="paxRows" :cabins="type === 'flight' ? ['Ekonomi', 'Business'] : []" @done="open = null" />
      </div>

      <button type="submit" class="hs__btn" :aria-label="labels.button"><span class="hs__btn-txt">{{ labels.button }}</span><BaseIcon class="hs__btn-txt" name="chevronDoubleRight" :size="24" /><BaseIcon class="hs__btn-ico" name="search" :size="32" /></button>
    </form>

    <p v-if="error" class="hs__err" role="alert">{{ error }}</p>
    <p v-else-if="trip === 'multi' && type === 'flight'" class="hs__note">Çoklu uçuşta her ayağı ayrı arayıp aynı sepete ekleyebilirsiniz.</p>

    <div v-if="type === 'flight' && !compact" class="hs__extra">
      <BaseCheckbox v-model="form.directOnly">Sadece direkt uçuşlar</BaseCheckbox>
    </div>
    <div v-else-if="type === 'car' && !compact" class="hs__extra">
      <BaseCheckbox v-model="form.dropElsewhere">Aracı farklı bir yere bırakacağım</BaseCheckbox>
      <label class="hs__age">Sürücü yaşı <strong>{{ form.driverAge }}</strong><BaseIcon name="chevronDown" :size="18" /><BaseIcon name="info" :size="16" class="hs__age-i" /><select v-model="form.driverAge" aria-label="Sürücü yaşı"><option v-for="a in ageOptions" :key="a">{{ a }}</option></select></label>
    </div>
  </section>
</template>

<style scoped>
/* Ölçüler turna.com'dan (1440px genişlikte) alındı. Kap genişliği 1248px. */
.hs { position: relative; z-index: 3; }
.hs__head { display: flex; flex-direction: column; gap: 38px; margin-bottom: 38px; max-width: 620px; }
.hs__title { margin-top: 10px; font-size: 40px; line-height: 50px; font-weight: 600; color: var(--c-text); white-space: pre-line; }

.hs__trip { display: flex; gap: 16px; margin-bottom: 22px; }
.hs__trip button { display: inline-flex; align-items: center; gap: 8px; border: 0; background: none; padding: 0; font-size: 14px; font-weight: 500; line-height: 24px; color: var(--c-text); }
.hs--ferry .hs__trip button { font-size: 16px; }
.hs--ferry .hs__trip { margin-bottom: 36px; }
.hs__radio { width: 24px; height: 24px; border-radius: 50%; border: 1px solid var(--c-border); background: #fff; display: grid; place-items: center; }
.hs__trip button.on .hs__radio { background: var(--c-primary); border-color: var(--c-primary); }
.hs__trip button.on .hs__radio::after { content: ''; width: 8px; height: 8px; border-radius: 50%; background: #fff; }

.hs__form { display: flex; gap: 16px; align-items: flex-start; }
.hs__bar { display: flex; align-items: stretch; height: 66px; background: #fff; border-radius: 10px; flex: 0 1 auto; min-width: 0; }
.hs__places { display: flex; align-items: center; position: relative; }
.hs__cell { position: relative; }
.hs__swap { position: relative; z-index: 3; flex-shrink: 0; width: 44px; height: 44px; margin: 0 -10px; border-radius: 50%; border: 1.6px solid #f0f0f0; background: #fff; display: grid; place-items: center; color: var(--c-text); padding: 0; }
.hs__swap:hover { border-color: var(--c-border); }

.hs__dates { position: relative; display: flex; align-items: center; padding-left: 9px; }
.hs__dates::before { content: ''; position: absolute; left: 4px; top: 16px; bottom: 16px; width: 1px; background: var(--c-border); }
.hs__date { height: 66px; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; padding: 0 20px; border: 0; border-radius: 10px; background: #fff; text-align: left; color: var(--c-text); }
.hs__date span, .hs__peoplebtn span { font-size: 12px; line-height: 16px; font-weight: 500; color: var(--c-text-soft); }
.hs__date strong, .hs__peoplebtn strong { font-size: 16px; line-height: 24px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
.hs__date.is-open, .hs__peoplebtn.is-open { box-shadow: 0 0 0 2px var(--c-primary); position: relative; z-index: 2; }
.hs__cal { position: relative; width: 40px; align-self: stretch; display: grid; place-items: center; flex-shrink: 0; }
.hs__cal::before { content: ''; position: absolute; left: 50%; top: 0; bottom: 0; width: 1px; background: var(--c-border); }
.hs__cal > span { position: relative; width: 40px; height: 40px; border-radius: 50%; border: 1px solid var(--c-border); background: #fff; display: grid; place-items: center; color: var(--c-text); }
.hs__addret { height: 64px; display: inline-flex; align-items: center; justify-content: center; gap: 4px; border: 0; background: none; padding: 20px 6px 20px 14px; font-size: 16px; font-weight: 500; color: var(--c-text-soft); white-space: nowrap; }
.hs__addret:hover { color: var(--c-primary); }
.hs__calpop { left: -200px; }
.hs__chips { display: flex; gap: 10px; padding: 0 20px 0 12px; }
.hs__chips button { height: 39px; padding: 0 12px; border-radius: 9px; border: 1px solid var(--c-border); background: #fff; font-size: 14px; color: var(--c-text-soft); }
.hs__chips button.on { border-color: var(--c-primary); color: var(--c-primary); font-weight: 500; }
.hs__time { position: relative; height: 54px; width: 64px; display: inline-flex; align-items: center; gap: 2px; color: var(--c-text); cursor: pointer; }
.hs__time strong { font-weight: 500; font-size: 14px; }
.hs__time select, .hs__age select { position: absolute; inset: 0; opacity: 0; cursor: pointer; width: 100%; }
.hs__sep { width: 1px; height: 34px; background: var(--c-border); margin: 0 4px 0 8px; }

.hs__people { position: relative; flex-shrink: 0; }
.hs__peoplebtn { height: 66px; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; padding: 0 20px; border: 0; border-radius: 10px; background: #fff; text-align: left; color: var(--c-text); width: 100%; }

.hs__btn { flex: 0 0 200px; height: 66px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 16px; margin-left: auto; border: 0; border-radius: 10px; background: var(--c-primary); color: #fff; font-weight: 600; font-size: 18px; line-height: 28px; white-space: nowrap; }
.hs__btn:hover { background: var(--c-primary-dark); }
.hs__btn-ico { display: none; }

.hs__extra { display: flex; align-items: center; gap: 24px; margin-top: 24px; }
.hs__extra :deep(.cb) { font-size: 16px; line-height: 24px; gap: 8px; align-items: center; }
.hs__extra :deep(.cb__box) { width: 24px; height: 24px; border: 1px solid #bfbfcf; border-radius: 6px; }
.hs__extra :deep(input:checked + .cb__box) { background: var(--c-primary); border-color: var(--c-primary); }
.hs__age { position: relative; display: inline-flex; align-items: center; gap: 4px; font-size: 16px; color: var(--c-text); cursor: pointer; }
.hs__age strong { font-weight: 600; }
.hs__age-i { color: var(--c-text-soft); margin-left: 2px; }
.hs__err, .hs__note { margin-top: 10px; font-size: 14px; }
.hs__err { color: var(--c-danger); }
.hs__note { color: var(--c-text-soft); }

/* Türe göre kutu genişlikleri (turna.com) */
.hs--flight .hs__cell--place { width: 224px; }
.hs--flight .hs__date { width: 158px; }
.hs--flight .hs__addret, .hs--flight .hs__date--ret { width: 178px; }
.hs--flight .hs__people { width: 180px; }
.hs--ferry .hs__cell--place { width: 223px; }
.hs--ferry .hs__date { width: 154px; }
.hs--ferry .hs__addret, .hs--ferry .hs__date--ret { width: 154px; }
.hs--ferry .hs__people { width: 182px; }
.hs--bus .hs__cell--place { width: 305px; }
.hs--bus .hs__date { width: 222px; }
.hs--bus .hs__bar { flex: 1 1 auto; }
.hs--hotel .hs__cell--place { width: 439px; }
.hs--hotel .hs__date { width: 161px; }
.hs--hotel .hs__people { width: 200px; }
.hs--car .hs__bar { flex: 1 1 auto; }
.hs--car .hs__places { flex: 1 1 auto; min-width: 0; }
.hs--car .hs__cell--place { flex: 1 1 0; min-width: 0; }
.hs--car .hs__date { width: 124px; padding-right: 6px; }
.hs--car .hs__dates { padding-right: 8px; }
.hs--car .hs__calpop { left: auto; right: 0; }

/* Kampanya sayfasındaki sade bant: kutular ince çerçeveli */
.hs--compact .hs__bar, .hs--compact .hs__peoplebtn { box-shadow: inset 0 0 0 1px var(--c-border); }

/* turna.com 1280px altında arama düğmesini 66px kare büyüteçe çevirir */
@media (max-width: 1279px) {
  .hs__btn { flex: 0 0 66px; padding: 0; }
  .hs__btn .hs__btn-txt { display: none; }
  .hs__btn .hs__btn-ico { display: block; }
  .hs--bus .hs__cell--place { width: 240px; }
  .hs--hotel .hs__cell--place { width: 330px; }
}
@media (max-width: 1100px) {
  .hs--flight .hs__cell--place, .hs--ferry .hs__cell--place { width: 190px; }
  .hs--flight .hs__addret, .hs--flight .hs__date--ret { width: 150px; }
}
@media (max-width: 1023px) {
  .hs__form { flex-wrap: wrap; }
  .hs__bar { flex: 1 1 100%; }
  .hs__people { flex: 1 1 auto; width: auto !important; }
  .hs__calpop { left: 0; }
}
@media (max-width: 767px) {
  .hs__head { gap: 24px; margin-bottom: 24px; }
  .hs__title { font-size: 24px; line-height: 30px; font-weight: 500; }
  .hs__trip { gap: 12px; flex-wrap: wrap; }
  .hs__bar { flex-direction: column; height: auto; }
  .hs__places { flex-direction: column; align-items: stretch; }
  .hs__cell--place { width: 100% !important; }
  .hs__cell--place + .hs__swap + .hs__cell--place, .hs__cell--place + .hs__cell--place { border-top: 1px solid var(--c-border); }
  .hs__swap { position: absolute; right: 16px; top: 44px; margin: 0; transform: rotate(90deg); }
  .hs__dates { border-top: 1px solid var(--c-border); padding-left: 0; flex-wrap: wrap; }
  .hs__dates::before { display: none; }
  .hs__date { flex: 1 1 0; width: auto !important; }
  .hs__addret { width: auto !important; flex: 1 1 0; }
  .hs__chips { padding: 0 12px 12px 20px; }
  .hs__people, .hs__btn { flex: 1 1 100%; }
  .hs__btn { height: 56px; padding: 0 16px; }
  .hs__btn .hs__btn-txt { display: block; }
  .hs__btn .hs__btn-ico { display: none; }
  .hs__extra { flex-wrap: wrap; gap: 12px; }
  .hs :deep(.pd), .hs :deep(.cal) { position: fixed; left: 16px !important; right: 16px; top: 80px; width: auto; max-height: calc(100vh - 100px); overflow: auto; }
}
</style>
