<script setup lang="ts">
// ORGANİZMA: Uçuş sonuçları (turna.com düzeni). Üstte yapışkan arama özeti (Nereden → Nereye · tarih · yolcu, "Aramayı
// Düzenle"); altında 300px filtre sütunu, 650px sonuç sütunu (gün şeridi, En Ucuz / En Hızlı / Önce Aktarmasız / Diğer
// sekmeleri, daha ucuz gün bilgisi, size özel kupon, uçuş kartları) ve 250px sağ sütun (destek ve araç kiralama kutuları).
// "Seç" → PackageModal (paket seçimi → sepet → ödeme). Filtre ve sıralama adres çubuğunda tutulur (paylaşılabilir).
import type { Campaign, Product } from '~/types'
import type { PlaceOption } from '~/utils/places'

const props = defineProps<{ from: PlaceOption; to: PlaceOption; date: string; adults: number; flights: Product[]; campaigns: Campaign[] }>()
const route = useRoute()
const auth = useAuthStore()
const ui = useUiStore()
const favorites = useFavoritesStore()
const toast = useToast()

// --- Filtre ve sıralama (adres çubuğunda) ---
type Sort = 'cheap' | 'fast' | 'direct' | 'early' | 'late'
const { get: q, list, set: setQuery, toggle, clear } = useQueryFilters()
const sort = computed<Sort>(() => (['cheap', 'fast', 'direct', 'early', 'late'].includes(q('sirala')) ? q('sirala') as Sort : 'cheap'))
const airlinesOn = computed(() => list('firma'))
const stops = computed(() => list('aktarma').filter((x) => x === 'direkt' || x === '1'))
const directOnly = computed(() => stops.value.join() === 'direkt')
// Kalkış saati aralığı adreste "saat=06:00-18:00" biçimindedir; değerler dakikaya çevrilir
const timeRange = computed(() => parseClockRange(q('saat')))
const timeOn = computed(() => !isFullDay(timeRange.value))
const bagOnly = computed(() => q('bagaj') === 'var')
const depOn = computed(() => list('kalkis'))
const filterKeys = ['firma', 'aktarma', 'saat', 'bagaj', 'kalkis']
const activeCount = computed(() => airlinesOn.value.length + stops.value.length + depOn.value.length + (timeOn.value ? 1 : 0) + (bagOnly.value ? 1 : 0))

const isDirect = (p: Product): boolean => /direkt/i.test(p.subtitle)
const hasBag = (p: Product): boolean => (p.variants[0]?.features ?? []).some((f) => /kg/.test(f) && !/kabin/i.test(f))
const depCode = (p: Product): string => airportCode(p.from)
const minutes = (d?: string): number => {
  const h = Number(d?.match(/(\d+)\s*s/)?.[1] ?? 0)
  const m = Number(d?.match(/(\d+)\s*dk/)?.[1] ?? 0)
  return h * 60 + m
}

// Seçili tarihte uçuş yoksa güzergâhın tüm tarihleri gösterilir (örnek veride her güzergâh tek tarihli)
const sameDay = computed(() => props.flights.filter((f) => f.date === props.date))
const pool = computed(() => (sameDay.value.length ? sameDay.value : props.flights))
const airlineOptions = computed(() => countOptions(pool.value.map(companyName)))
const stopOptions = [{ value: 'direkt', label: 'Direkt' }, { value: '1', label: '1 aktarma' }]
const filtered = computed(() => pool.value.filter((f) =>
  (!airlinesOn.value.length || airlinesOn.value.includes(companyName(f))) &&
  (!stops.value.length || stops.value.includes(isDirect(f) ? 'direkt' : '1')) &&
  (!timeOn.value || (!!f.time && clockToMinutes(f.time) >= timeRange.value.from && clockToMinutes(f.time) <= timeRange.value.to)) &&
  (!bagOnly.value || hasBag(f)) &&
  (!depOn.value.length || depOn.value.includes(depCode(f)))
))
const depOptions = computed(() => countOptions(pool.value.map(depCode)).map((o) => ({ ...o, label: `${props.from.kind === 'city' ? props.from.city : props.from.name} (${o.value})` })))
// "Günlük Tahmini Fiyatlar": bu güzergâhtaki her tarihin en düşük fiyatı
const dailyOpen = ref(false)
const daily = computed(() => {
  const m = new Map<string, number>()
  for (const f of props.flights) if (f.date) m.set(f.date, Math.min(m.get(f.date) ?? Infinity, f.price))
  return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0]))
})
const dailyMin = computed(() => Math.min(...daily.value.map(([, v]) => v)))
const sorted = computed(() => {
  const list = [...filtered.value]
  switch (sort.value) {
    case 'fast': return list.sort((a, b) => minutes(a.duration) - minutes(b.duration))
    case 'direct': return list.sort((a, b) => Number(isDirect(b)) - Number(isDirect(a)) || a.price - b.price)
    case 'early': return list.sort((a, b) => (a.time ?? '').localeCompare(b.time ?? ''))
    case 'late': return list.sort((a, b) => (b.time ?? '').localeCompare(a.time ?? ''))
    default: return list.sort((a, b) => a.price - b.price)
  }
})
const cheapestId = computed(() => [...filtered.value].sort((a, b) => a.price - b.price)[0]?.id)
const fastestId = computed(() => [...filtered.value].sort((a, b) => minutes(a.duration) - minutes(b.duration))[0]?.id)
const otherOpen = ref(false)

// --- Gün şeridi ---
const isoAdd = (base: string, days: number): string => {
  const d = new Date(`${base}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}
const pretty = (iso: string): string => {
  const d = new Date(`${iso}T12:00:00Z`)
  return `${d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', timeZone: 'UTC' })} ${d.toLocaleDateString('tr-TR', { weekday: 'short', timeZone: 'UTC' })}`
}
function dayLink(delta: number): { path: string; query: typeof route.query } {
  return { path: route.path.replace(/\/[^/]+$/, `/${isoAdd(props.date, delta)}`), query: route.query }
}
// Başka günde daha ucuz uçuş varsa bilgi bandı
const cheaperDay = computed(() => {
  const today = pool.value.length ? Math.min(...pool.value.map((f) => f.price)) : Infinity
  const other = props.flights.filter((f) => f.date && f.date !== props.date && f.price < today).sort((a, b) => a.price - b.price)[0]
  if (!other || !sameDay.value.length) return null
  const diff = Math.round((Date.parse(`${other.date}T12:00:00Z`) - Date.parse(`${props.date}T12:00:00Z`)) / 86400000)
  return { date: other.date ?? '', save: today - other.price, days: Math.abs(diff), verb: diff > 0 ? 'erteleyerek' : 'öne alarak' }
})
// Seçili günde uçuş yoksa en yakın uçuş günü
const nearestDay = computed(() => {
  if (sameDay.value.length) return ''
  const gap = (d: string): number => Math.abs(Date.parse(`${d}T12:00:00Z`) - Date.parse(`${props.date}T12:00:00Z`))
  return daily.value.map(([d]) => d).sort((a, b) => gap(a) - gap(b))[0] ?? ''
})

// --- Kupon, paket, favori, düzenleme ---
// Uçuş kuponu (UCUS500) yalnızca yurt dışında geçerli; yurt içinde her üründe geçen kupon gösterilir
const isIntl = computed(() => props.flights.some((f) => f.categorySlugs.includes('yurt-disi-ucuslar')))
const coupon = computed(() => props.campaigns.find((c) => c.code && c.type === (isIntl.value ? 'flight' : 'all')))
const couponOn = ref(false)
const picked = ref<Product | null>(null)
const editing = ref(false)
async function fav(p: Product): Promise<void> {
  if (!auth.isLoggedIn) { ui.openLogin(route.fullPath, 'login'); return }
  await favorites.toggle(p.id)
}
// Alarm Hesabım > Fiyat Alarmlarım sayfasına kaydedilir; hedef, listedeki en ucuz bilettir
const demoAccount = useDemoAccountStore()
onMounted(() => demoAccount.load())
const alarmCities = computed(() => ({ from: cityName(props.flights[0]?.from), to: cityName(props.flights[0]?.to) }))
const savedAlarm = computed(() => demoAccount.alarmFor(alarmCities.value.from, alarmCities.value.to))
const alarm = computed(() => !!savedAlarm.value?.active)
function toggleAlarm(): void {
  if (!auth.isLoggedIn) { ui.openLogin(route.fullPath, 'login'); return }
  const { from, to } = alarmCities.value
  if (!from || !to) { toast.info('Bu rotada uçuş olmadığı için alarm kurulamadı.'); return }
  if (savedAlarm.value) demoAccount.toggleAlarm(savedAlarm.value.id)
  else demoAccount.saveAlarm(from, to, Math.min(...props.flights.map((f) => f.price)))
  toast.info(alarm.value ? 'Fiyat alarmı kaydedildi (demo: bildirim gönderilmez).' : 'Fiyat alarmı kapatıldı.')
}
function toggleCoupon(): void {
  couponOn.value = !couponOn.value
  if (couponOn.value) toast.success(`${coupon.value?.code} kodu seçildi. Uçuş seçince sepetinize uygulanır.`)
}
// Sağ sütun
const infoSlides = [
  { image: '/images/turna/icons/online-support.svg', title: 'Ücretsiz Canlı Destek', text: 'Sorularınız için seyahat uzmanlarımızdan ücretsiz destek alın.', to: '/iletisim' },
  { image: '/images/turna/icons/online-cancel.svg', title: 'İade ve Değişim', text: 'Biletinizin iade ve değişim koşullarını tek sayfada inceleyin.', to: '/iade-ve-degisim-kosullari' },
  { image: '/images/turna/icons/turna-puan.svg', title: 'Kart Puan', text: 'Kredi kartı puanlarınızı seyahatinizde nasıl kullanacağınızı görün.', to: '/kredi-karti-puanlari' }
]
const carTitle = computed(() => (props.to.kind === 'airport' ? `${props.to.name}nda araç kiralayın.` : `${props.to.city} varışında araç kiralayın.`))
const routeTitle = computed(() => `${props.from.city} → ${props.to.city}`)
</script>

<template>
  <div class="fr">
    <!-- Yapışkan arama özeti -->
    <div class="fr__sticky">
      <div class="container">
        <div class="fr__summary">
          <div class="fr__sum">
            <strong>{{ from.city }} <BaseIcon name="arrowRight" :size="18" /> {{ to.city }}</strong>
            <span>{{ pretty(date) }}</span>
            <span><BaseIcon name="account" :size="16" />{{ adults }} Yolcu</span>
          </div>
          <div class="fr__actions">
            <button type="button" :aria-expanded="editing" @click="editing = !editing"><BaseIcon name="edit" :size="18" />Aramayı Düzenle<BaseIcon :name="editing ? 'chevronUp' : 'chevronDown'" :size="18" /></button>
            <div class="fr__daily">
              <button type="button" :aria-expanded="dailyOpen" @click="dailyOpen = !dailyOpen"><BaseIcon name="chart" :size="18" />Günlük Tahmini Fiyatlar<BaseIcon :name="dailyOpen ? 'chevronUp' : 'chevronDown'" :size="18" /></button>
              <div v-if="dailyOpen" class="fr__dmenu">
                <NuxtLink v-for="[d, price] in daily" :key="d" :to="{ path: route.path.replace(/\/[^/]+$/, `/${d}`), query: route.query }" :class="{ on: d === date, low: price === dailyMin }" @click="dailyOpen = false"><span>{{ pretty(d) }}</span><strong>{{ formatPrice(price) }}</strong></NuxtLink>
              </div>
            </div>
          </div>
        </div>
        <div v-if="editing" class="fr__edit"><HeroSearch compact initial-type="flight" /></div>
      </div>
    </div>

    <div class="container fr__grid">
      <!-- Filtreler -->
      <div class="fr__left">
        <div class="fr__alarm">
          <span class="fr__alarmico"><BaseIcon name="bellFilled" :size="20" /></span>
          <span class="fr__alarmtxt"><strong>Fiyat Alarmı Kur</strong><small>Fiyatlar değiştiğinde bildirim alın</small></span>
          <button type="button" class="fr__switch" :class="{ on: alarm }" role="switch" :aria-checked="alarm" aria-label="Fiyat alarmı" @click="toggleAlarm"><span /></button>
        </div>
        <FilterSidebar flat :total="sorted.length" :active-count="activeCount" @clear="clear(filterKeys)">
          <FilterSection title="Öneriler">
            <FilterOptions :options="stopOptions" :selected="stops" @toggle="toggle('aktarma', $event)" />
          </FilterSection>
          <FilterSection title="Hava Yolu Şirketleri">
            <FilterOptions class="fr__airlines" :options="airlineOptions" :selected="airlinesOn" @toggle="toggle('firma', $event)">
              <template #option="{ option }">
                <span class="fr__al"><BaseBrandLogo :slug="pool.find(f => companyName(f) === option.value)?.brandSlug ?? ''">{{ option.label.slice(0, 2).toLocaleUpperCase('tr-TR') }}</BaseBrandLogo></span>{{ option.label }}
              </template>
              <template #after="{ option }"><button type="button" class="fr__only" @click="setQuery({ firma: option.value })">Sadece</button></template>
            </FilterOptions>
          </FilterSection>
          <FilterSection title="Saat Aralığı">
            <TimeRangeFilter label="Kalkış Saati" :from="timeRange.from" :to="timeRange.to" @change="setQuery({ saat: formatClockRange($event) })" />
          </FilterSection>
          <FilterSection title="Bagaj" :default-open="false">
            <FilterOptions :options="[{ value: 'var', label: 'Bagaj hakkı dahil uçuşlar' }]" :selected="bagOnly ? ['var'] : []" @toggle="toggle('bagaj', $event)" />
          </FilterSection>
          <FilterSection title="Aktarma" :default-open="false">
            <FilterOptions type="radio" name="fr-akt" :options="[{ value: 'all', label: 'Tümü' }, { value: 'direkt', label: 'Sadece direkt' }]" :selected="directOnly ? ['direkt'] : stops.length ? [] : ['all']" @toggle="setQuery({ aktarma: $event === 'all' ? '' : $event })" />
          </FilterSection>
          <FilterSection title="Kalkış Havalimanları" :default-open="false">
            <FilterOptions :options="depOptions" :selected="depOn" @toggle="toggle('kalkis', $event)" />
          </FilterSection>
        </FilterSidebar>
      </div>

      <!-- Sonuçlar -->
      <section class="fr__mid" :aria-label="`${routeTitle} uçuşları`">
        <div class="fr__days">
          <NuxtLink :to="dayLink(-1)" class="fr__day"><BaseIcon name="chevronLeft" :size="20" />{{ pretty(isoAdd(date, -1)) }}</NuxtLink>
          <strong>{{ pretty(date) }}</strong>
          <NuxtLink :to="dayLink(1)" class="fr__day">{{ pretty(isoAdd(date, 1)) }}<BaseIcon name="chevronRight" :size="20" /></NuxtLink>
        </div>
        <div class="fr__tabs" role="tablist" aria-label="Sıralama">
          <button v-for="[k, l] in ([['cheap', 'En Ucuz'], ['fast', 'En Hızlı'], ['direct', 'Önce Aktarmasız']] as Array<[Sort, string]>)" :key="k" type="button" role="tab" :aria-selected="sort === k" :class="{ on: sort === k }" @click="setQuery({ sirala: k === 'cheap' ? '' : k })">{{ l }}</button>
          <div class="fr__other">
            <button type="button" role="tab" :aria-selected="sort === 'early' || sort === 'late'" :class="{ on: sort === 'early' || sort === 'late' }" :aria-expanded="otherOpen" @click="otherOpen = !otherOpen">{{ sort === 'early' ? 'Erken kalkış' : sort === 'late' ? 'Geç kalkış' : 'Diğer' }}<BaseIcon name="chevronDown" :size="18" /></button>
            <div v-if="otherOpen" class="fr__menu">
              <button type="button" @click="setQuery({ sirala: 'early' }); otherOpen = false">Kalkış saati (erken)</button>
              <button type="button" @click="setQuery({ sirala: 'late' }); otherOpen = false">Kalkış saati (geç)</button>
            </div>
          </div>
        </div>

        <div v-if="cheaperDay || nearestDay" class="fr__tip">
          <svg class="icon" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 1h2v2h6V1h2v2h3a2 2 0 0 1 2 2v2H2V5a2 2 0 0 1 2-2h3zM2 9h20v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" /><path fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" d="m9 19 6-7M9 12.8v.01M15 18.2v.01" /></svg>
          <p v-if="cheaperDay">Uçuşunu <b>{{ cheaperDay.days }}</b> gün {{ cheaperDay.verb }} <b>{{ formatPrice(cheaperDay.save) }}</b> daha ucuza uçabilirsin.</p>
          <p v-else><b>{{ pretty(date) }}</b> için uçuş yok; yakın tarihler listeleniyor.</p>
          <NuxtLink :to="{ path: route.path.replace(/\/[^/]+$/, `/${cheaperDay?.date ?? nearestDay}`), query: route.query }" class="fr__tipbtn">Tarihe Git</NuxtLink>
        </div>

        <div v-if="coupon" class="fr__deal">
          <h3>Turna Klon'a Özel Fırsatlar</h3>
          <label class="fr__coupon" :title="`Kupon kodu: ${coupon.code}`">
            <span class="fr__cbrand"><BaseLogo plain :width="75" /><input type="checkbox" class="fr__check" :checked="couponOn" :aria-label="`${coupon.code} kuponunu kullan`" @change="toggleCoupon"></span>
            <span class="fr__cdisc"><BaseIcon name="info" :size="18" />{{ coupon.discountText }} İndirim</span>
          </label>
        </div>

        <div v-if="sorted.length" class="fr__list">
          <FlightCard v-for="f in sorted" :key="f.id" :flight="f" :badge="f.id === cheapestId ? 'En Ucuz' : f.id === fastestId ? 'En Hızlı' : ''" :favorite="favorites.isFavorite(f.id)" @select="picked = f" @toggle-favorite="fav(f)" />
        </div>
        <EmptyState v-else icon="plane" :title="flights.length ? 'Filtrelere uyan uçuş yok' : 'Bu güzergâhta uçuş bulunamadı'" :text="flights.length ? 'Filtreleri değiştirerek tekrar deneyin.' : 'Örnek veride bu güzergâh yok. İstanbul çıkışlı uçuşları deneyebilirsiniz.'" :action-label="flights.length ? '' : 'Uçak bileti ara'" action-to="/ucak-bileti">
          <BaseButton v-if="activeCount" variant="secondary" @click="clear(filterKeys)">Filtreleri temizle</BaseButton>
        </EmptyState>
      </section>

      <!-- Sağ sütun -->
      <aside class="fr__right">
        <InfoSlider :slides="infoSlides" />
        <NuxtLink to="/arac-kiralama" class="fr__ad">
          <span class="fr__adtag">{{ pretty(date) }}</span>
          <strong>{{ carTitle }}</strong>
          <p>Avantajlı fiyatlarla aracınızı hemen kiralayın.</p>
          <BaseImage :photo="17612417" alt="Kiralık araç" :width="400" ratio="16 / 9" />
        </NuxtLink>
      </aside>
    </div>

    <ClientOnly><PackageModal :flight="picked" :passengers="adults" :coupon="couponOn ? coupon?.code : ''" @close="picked = null" /></ClientOnly>
  </div>
</template>

<style scoped>
/* turna.com ölçüleri: zemin #f5f5f9; özet çubuğu 68px, zeminle aynı renk, 10px köşe; sütunlar 300 / 650 / 250, 24px ara */
.fr { background: var(--c-bg-soft); min-height: 100vh; padding-bottom: 48px; }
.fr__sticky { position: sticky; top: var(--header-h); z-index: 20; background: var(--c-bg-soft); padding: 16px 0; }
.fr__summary { display: flex; justify-content: space-between; align-items: center; gap: 16px; min-height: 68px; padding: 12px 24px; border: 1px solid #e9e9ea; border-radius: 10px; }
.fr__sum { display: flex; align-items: center; flex-wrap: wrap; }
.fr__sum > * { display: inline-flex; align-items: center; gap: 6px; padding-right: 16px; font-size: 16px; color: var(--c-text); }
.fr__sum > * + * { padding-left: 16px; border-left: 1px solid var(--c-border); }
.fr__sum strong { font-weight: 500; }
.fr__actions button { display: inline-flex; align-items: center; gap: 6px; border: 0; background: none; font-size: 16px; color: var(--c-text); padding: 0; }
.fr__actions { display: flex; align-items: center; }
.fr__actions .icon:first-child { color: var(--c-primary); }
.fr__daily { margin-left: 16px; padding-left: 16px; border-left: 1px solid var(--c-border); }
.fr__daily { position: relative; display: flex; }
.fr__dmenu { position: absolute; right: 0; top: calc(100% + 12px); z-index: 6; width: 280px; max-height: 320px; overflow: auto; background: #fff; border-radius: 10px; box-shadow: 0 16px 50px 2px rgba(20, 20, 20, 0.2); padding: 8px; display: flex; flex-direction: column; }
.fr__dmenu a { display: flex; justify-content: space-between; padding: 10px 12px; border-radius: 8px; font-size: 14px; color: var(--c-text); }
.fr__dmenu a:hover, .fr__dmenu a.on { background: var(--c-bg-soft); }
.fr__dmenu a.low strong { color: #2e8b57; }
.fr__dmenu strong { font-weight: 600; }
.fr__edit { margin-top: 12px; background: #fff; border: 1px solid #e9e9ea; border-radius: 10px; padding: 16px; }
.fr__grid { display: grid; grid-template-columns: 300px minmax(0, 650px) 250px; column-gap: 24px; align-items: start; justify-content: space-between; }
.fr__left, .fr__right { display: flex; flex-direction: column; gap: 16px; }
.fr__left { padding-right: 4px; }
.fr__right { position: sticky; top: calc(var(--header-h) + 110px); }
.fr__alarm { display: flex; align-items: center; gap: 8px; height: 72px; padding: 0 16px; background: #fff; border: 1px solid var(--c-border); border-radius: 10px; }
.fr__alarmico { width: 32px; height: 32px; border-radius: 10px; background: #f2f2f9; display: grid; place-items: center; color: var(--c-primary); }
.fr__alarmtxt { flex: 1; display: flex; flex-direction: column; }
.fr__alarmtxt strong { font-size: 16px; line-height: 22px; font-weight: 600; }
.fr__alarmtxt small { font-size: 12px; color: var(--c-text-soft); }
.fr__switch { width: 40px; height: 24px; padding: 2px; border: 0; border-radius: 32px; background: #d6d9de; transition: background 0.2s; }
.fr__switch span { display: block; width: 20px; height: 20px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1); transition: transform 0.2s; }
.fr__switch.on { background: var(--c-primary); }
.fr__switch.on span { transform: translateX(16px); }
/* turna.com onay kutusu: ince gri çerçeve, seçilince lacivert zemin ve beyaz tik */
.fr__check { appearance: none; flex-shrink: 0; width: 20px; height: 20px; margin: 0; border: 1px solid #c4c7cc; border-radius: 4px; background: #fff center / 14px no-repeat; cursor: pointer; }
.fr__check:checked { border-color: var(--c-primary); background-color: var(--c-primary); background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23fff'%3E%3Cpath d='M21 7 9 19l-5.5-5.5 1.41-1.41L9 16.17 19.59 5.59z'/%3E%3C/svg%3E"); }
.fr__check:focus-visible { outline: 2px solid var(--c-primary); outline-offset: 2px; }
.fr__al { width: 24px; height: 24px; margin: -2px 8px -2px 0; vertical-align: middle; border: 1px solid #f2f2f9; border-radius: 4px; display: inline-grid; place-items: center; font-size: 9px; font-weight: 700; color: var(--c-primary); }
/* "Sadece" yalnızca satırın üzerine gelince ya da klavyeyle odaklanınca çıkar (dokunmatikte hep görünür) */
@media (hover: hover) { .fr__airlines :deep(.fo__row:not(:hover):not(:focus-within) .fr__only) { opacity: 0; } }
.fr__only { border: 0; background: none; padding: 0; font-size: 14px; font-weight: 500; color: var(--c-primary); }
.fr__mid { display: flex; flex-direction: column; gap: 16px; }
.fr__days { display: flex; justify-content: space-between; align-items: center; height: 59px; padding: 0 14px; background: #fff; border-radius: 10px; box-shadow: 0 4px 8px 2px rgba(20, 20, 20, 0.03); font-size: 14px; }
.fr__days strong { font-weight: 400; color: var(--c-text); }
.fr__day { display: inline-flex; align-items: center; gap: 8px; color: var(--c-primary); }
.fr__tabs { position: relative; display: grid; grid-template-columns: repeat(4, 1fr); background: #fff; border-radius: 10px; box-shadow: 0 4px 8px 2px rgba(20, 20, 20, 0.03); }
.fr__tabs > button, .fr__other > button { position: relative; height: 56px; width: 100%; border: 0; background: none; font-size: 14px; font-weight: 500; color: var(--c-text); display: inline-flex; align-items: center; justify-content: center; gap: 4px; }
.fr__tabs > * + * { border-left: 1px solid #ececf1 !important; }
.fr__tabs button.on { color: var(--c-primary); }
.fr__tabs > button.on::after, .fr__other > button.on::after { content: ''; position: absolute; left: 18px; right: 18px; bottom: 0; height: 2px; border-radius: 2px 2px 0 0; background: var(--c-primary); }
.fr__other { position: relative; }
.fr__menu { position: absolute; right: 0; top: calc(100% + 4px); z-index: 5; background: #fff; border-radius: 10px; box-shadow: 0 16px 50px 2px rgba(20, 20, 20, 0.2); padding: 8px; display: flex; flex-direction: column; min-width: 200px; }
.fr__menu button { border: 0; background: none; text-align: left; padding: 10px 12px; border-radius: 8px; font-size: 14px; }
.fr__menu button:hover { background: var(--c-bg-soft); }
.fr__tip { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 16px; background: #f2faf9; border: 1px solid #ccebe9; border-radius: 10px; font-size: 16px; }
.fr__tip { justify-content: flex-start; }
.fr__tip p { flex: 1; font-size: 14px; line-height: 20px; }
.fr__tip b { font-weight: 600; }
.fr__tip .icon { color: #47adaa; flex-shrink: 0; }
.fr__tip b { font-weight: 600; }
.fr__tipbtn { flex-shrink: 0; height: 32px; padding: 0 16px; border-radius: 8px; background: #47adaa; color: #fff; font-size: 14px; font-weight: 500; display: grid; place-items: center; }
.fr__deal { padding: 16px; border: 1px solid #dedbf9; border-radius: 10px; background: linear-gradient(#eeecfb, #faf9fd); box-shadow: 0 4px 8px 2px rgba(20, 20, 20, 0.03); display: flex; flex-direction: column; gap: 16px; }
.fr__deal h3 { font-size: 16px; font-weight: 600; color: var(--c-purple); }
/* Bilet: üstte logo ve onay kutusu, kesik çizgi hizasında iki yanda çentik, altta indirim */
.fr__coupon { position: relative; align-self: flex-start; width: 154px; background: #fff; border: 1px solid #dedbf9; border-radius: 8px; cursor: pointer; }
.fr__cbrand { position: relative; display: flex; justify-content: space-between; align-items: center; height: 46px; padding: 0 12px; margin: 0 5px; border-bottom: 1px dashed #dedbf9; }
.fr__cbrand { padding: 0 6px; }
.fr__coupon::before, .fr__coupon::after { content: ''; position: absolute; top: 40px; width: 6px; height: 11px; background: #f5f3fc; border: 1px solid #dedbf9; }
.fr__coupon::before { left: -1px; border-left: 0; border-radius: 0 6px 6px 0; }
.fr__coupon::after { right: -1px; border-right: 0; border-radius: 6px 0 0 6px; }
.fr__cdisc { display: flex; align-items: center; gap: 5px; height: 36px; padding: 0 13px; font-size: 14px; font-weight: 500; color: var(--c-purple); }
.fr__list { display: flex; flex-direction: column; gap: 16px; }
.fr__ad { position: relative; display: flex; flex-direction: column; gap: 8px; padding: 16px 16px 0; background: #fff; border: 1px solid var(--c-border); border-radius: 10px; overflow: hidden; }
.fr__adtag { align-self: flex-start; padding: 2px 8px; border-radius: 4px; background: var(--c-chip); font-size: 12px; font-weight: 500; color: var(--c-text-soft); }
.fr__ad strong { font-size: 16px; line-height: 21px; font-weight: 600; color: var(--c-text); }
.fr__ad p { font-size: 13px; line-height: 19px; color: var(--c-text-soft); }
.fr__ad :deep(.img) { margin: 8px -16px 0; }
@media (max-width: 1279px) { .fr__grid { grid-template-columns: 260px minmax(0, 1fr); } .fr__right { display: none; } }
@media (max-width: 991px) { .fr__grid { grid-template-columns: 1fr; } .fr__left { padding-right: 0; margin-bottom: 16px; } .fr__sticky { position: static; } }
@media (max-width: 575px) { .fr__tabs { grid-template-columns: repeat(2, 1fr); } .fr__summary { padding: 12px 16px; } .fr__sum > *, .fr__actions button { font-size: 14px; } .fr__sum > * { padding-right: 8px; } .fr__sum > * + * { padding-left: 8px; } .fr__summary, .fr__actions { flex-wrap: wrap; gap: 8px 16px; } .fr__daily { margin-left: 0; padding-left: 0; border-left: 0; } .fr__tip { flex-wrap: wrap; } }
</style>
