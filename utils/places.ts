// Arama kutusundaki yer önerileri: şehirler, havalimanları, otogarlar ve feribot limanları.
// Turna'nın API'si kullanılmaz (scraping yasak); liste bu proje için elle yazılmış sabit veridir.
import type { ProductType } from '~/types'

export interface PlaceOption {
  /** city: şehir (tüm havalimanları/otogarlar), airport: tek havalimanı, port: liman */
  kind: 'city' | 'airport' | 'port'
  /** Listede kalın yazılan ad */
  name: string
  /** Altındaki gri açıklama (ülke ya da "Tüm Havalimanları") */
  detail: string
  /** Sağdaki kod (IST, SAW ...); yoksa boş */
  code: string
  /** Aramada kullanılan şehir adı */
  city: string
  /** Kutuda görünen metin, ör. "İstanbul - Tüm Havalimanları (IST)" */
  label: string
}

const airport = (city: string, name: string, code: string, country = 'Türkiye'): PlaceOption => ({
  kind: 'airport', name, detail: country, code, city, label: `${city} - ${name.replace(/ Havalimanı$/, '')} (${code})`
})
const cityAll = (city: string, code: string, country = 'Türkiye'): PlaceOption => ({
  kind: 'city', name: city, detail: 'Tüm Havalimanları', code, city, label: `${city} - Tüm Havalimanları (${code})`
})
const plainCity = (city: string, detail = 'Türkiye'): PlaceOption => ({ kind: 'city', name: city, detail, code: '', city, label: city })
const port = (city: string, country: string): PlaceOption => ({ kind: 'port', name: city, detail: country, code: '', city, label: city })

export const airports: PlaceOption[] = [
  cityAll('İstanbul', 'IST'),
  airport('İstanbul', 'İstanbul Havalimanı', 'IST'),
  airport('İstanbul', 'Sabiha Gökçen Havalimanı', 'SAW'),
  airport('Ankara', 'Esenboğa Havalimanı', 'ESB'),
  airport('İzmir', 'Adnan Menderes Havalimanı', 'ADB'),
  airport('Antalya', 'Antalya Havalimanı', 'AYT'),
  airport('Bodrum', 'Milas-Bodrum Havalimanı', 'BJV'),
  airport('Dalaman', 'Dalaman Havalimanı', 'DLM'),
  airport('Trabzon', 'Trabzon Havalimanı', 'TZX'),
  airport('Kapadokya', 'Kapadokya Havalimanı', 'NAV'),
  airport('Kayseri', 'Erkilet Havalimanı', 'ASR'),
  airport('Gaziantep', 'Gaziantep Havalimanı', 'GZT'),
  airport('Adana', 'Çukurova Havalimanı', 'COV'),
  airport('Malatya', 'Malatya Havalimanı', 'MLX'),
  airport('Van', 'Ferit Melen Havalimanı', 'VAN'),
  airport('Erzurum', 'Erzurum Havalimanı', 'ERZ'),
  airport('Diyarbakır', 'Diyarbakır Havalimanı', 'DIY'),
  airport('Samsun', 'Çarşamba Havalimanı', 'SZF'),
  airport('Mardin', 'Mardin Havalimanı', 'MQM'),
  airport('Lefkoşa', 'Ercan Havalimanı', 'ECN', 'Kıbrıs'),
  airport('Londra', 'Heathrow Havalimanı', 'LHR', 'Birleşik Krallık'),
  airport('Paris', 'Charles de Gaulle Havalimanı', 'CDG', 'Fransa'),
  airport('Amsterdam', 'Schiphol Havalimanı', 'AMS', 'Hollanda'),
  airport('Berlin', 'Brandenburg Havalimanı', 'BER', 'Almanya'),
  airport('Roma', 'Fiumicino Havalimanı', 'FCO', 'İtalya'),
  airport('Barselona', 'El Prat Havalimanı', 'BCN', 'İspanya'),
  airport('Dubai', 'Dubai Uluslararası Havalimanı', 'DXB', 'Birleşik Arap Emirlikleri')
]

const turkishCities = ['İstanbul', 'Ankara', 'İzmir', 'Antalya', 'Bursa', 'Trabzon', 'Kapadokya', 'Eskişehir', 'Konya', 'Bodrum', 'Fethiye', 'Marmaris', 'Samsun', 'Adana', 'Muğla', 'Kayseri', 'Gaziantep', 'Pamukkale', 'Çeşme', 'Kuşadası']

export const ferryPorts: PlaceOption[] = [
  port('Bodrum', 'Türkiye'), port('Çeşme', 'Türkiye'), port('Kuşadası', 'Türkiye'), port('Marmaris', 'Türkiye'), port('Ayvalık', 'Türkiye'),
  port('Kaş', 'Türkiye'), port('Datça', 'Türkiye'), port('İstanbul', 'Türkiye'), port('Bursa', 'Türkiye'), port('Eskihisar', 'Türkiye'), port('Gelibolu', 'Türkiye'),
  port('Kos', 'Yunanistan'), port('Sakız', 'Yunanistan'), port('Samos', 'Yunanistan'), port('Rodos', 'Yunanistan'), port('Midilli', 'Yunanistan'), port('Meis', 'Yunanistan'), port('Simi', 'Yunanistan')
]

/** Ürün türüne göre aranabilir yerler */
export function placesFor(type: ProductType): PlaceOption[] {
  if (type === 'flight') return airports
  if (type === 'ferry') return ferryPorts
  if (type === 'hotel') return turkishCities.map((c) => plainCity(c, 'Şehir · Türkiye'))
  return turkishCities.map((c) => plainCity(c))
}

/** Öneri kutusunun boş hâlinde çıkan "Popüler Şehirler" düğmeleri */
export const popularPlaceNames: Record<ProductType, string[]> = {
  flight: ['İstanbul', 'İzmir', 'Antalya', 'Malatya', 'Ankara', 'Kayseri', 'Adana', 'Bodrum', 'Dalaman'],
  hotel: ['Antalya', 'Bodrum', 'İstanbul', 'Fethiye', 'Kapadokya', 'Marmaris', 'Çeşme'],
  bus: ['İstanbul', 'Ankara', 'İzmir', 'Antalya', 'Bursa', 'Eskişehir', 'Konya', 'Trabzon'],
  car: ['İstanbul', 'Antalya', 'İzmir', 'Ankara', 'Fethiye', 'Bodrum'],
  ferry: ['Bodrum', 'Kos', 'Çeşme', 'Sakız', 'Kuşadası', 'Samos', 'Rodos', 'Midilli']
}

/** Türkçe büyük/küçük harf ve şapka farkını yok sayan karşılaştırma anahtarı */
export function placeKey(s: string): string {
  return s.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').trim()
}

/** Yazılan metne uyan yerler (en çok 6), şehir satırı havalimanlarından önce gelir */
export function searchPlaces(type: ProductType, text: string): PlaceOption[] {
  const k = placeKey(text)
  if (!k) return []
  return placesFor(type)
    .filter((p) => [p.name, p.city, p.code, p.detail].some((v) => placeKey(v).includes(k)))
    .sort((a, b) => Number(placeKey(b.name).startsWith(k) || placeKey(b.city).startsWith(k)) - Number(placeKey(a.name).startsWith(k) || placeKey(a.city).startsWith(k)))
    .slice(0, 6)
}

/** Bir şehir adının ürün türündeki karşılığı (Popüler Şehirler düğmesine basınca) */
export function placeForCity(type: ProductType, city: string): PlaceOption {
  const list = placesFor(type)
  return list.find((p) => p.city === city && p.kind === 'city') ?? list.find((p) => p.city === city) ?? plainCity(city)
}

/** Resmî tatiller (takvimdeki turuncu nokta). Sabit tarihli olanlar her yıl için üretilir. */
const fixedHolidays: Array<[string, string]> = [
  ['01-01', 'Yılbaşı'], ['04-23', 'Ulusal Egemenlik ve Çocuk Bayramı'], ['05-01', 'Emek ve Dayanışma Günü'],
  ['05-19', 'Atatürk\'ü Anma, Gençlik ve Spor Bayramı'], ['07-15', 'Demokrasi ve Milli Birlik Günü'],
  ['08-30', 'Zafer Bayramı'], ['10-29', 'Cumhuriyet Bayramı']
]
export function holidayName(iso: string): string {
  return fixedHolidays.find(([md]) => iso.slice(5) === md)?.[1] ?? ''
}

/** Ürün sekmelerinin açtığı tanıtım sayfaları (turna.com'daki gibi her sekme ayrı bir sayfadır) */
export const productLandingPaths: Record<ProductType, string> = {
  flight: '/ucak-bileti', hotel: '/otel', bus: '/otobus-bileti', car: '/arac-kiralama', ferry: '/feribot-bileti'
}

// ---------------------------------------------------------------------------
// Uçuş arama adresi (turna.com düzeni): /ucak-bileti/tek-yon/{nereden}-{nereye}/{YYYY-AA-GG}?adult=1
// {nereden}/{nereye}: seçilen yerin "şehir - havalimanı" adından üretilen kısa ad, ör. "istanbul-tum-havalimanlari".

/** Bir yerin adresteki kısa adı */
export function placeSlug(p: PlaceOption): string {
  return slugify(p.kind === 'city' ? `${p.city} tum havalimanlari` : `${p.city} ${p.name.replace(/ Havalimanı$/, '')}`)
}

/** Yazılan metin ya da seçilen yer için adres parçası */
export function placeSlugFromText(text: string): string {
  const exact = airports.find((a) => a.label === text)
  return exact ? placeSlug(exact) : slugify(text.split(' - ')[0] ?? text)
}

/** "istanbul-tum-havalimanlari-izmir-adnan-menderes" → iki yer. Bilinmeyen kısımlar düz şehir adı sayılır. */
export function parseFlightRoute(route: string): { from: PlaceOption; to: PlaceOption } | null {
  const known = [...airports].sort((a, b) => placeSlug(b).length - placeSlug(a).length)
  for (const a of known) {
    const s = placeSlug(a)
    if (!route.startsWith(`${s}-`)) continue
    const rest = route.slice(s.length + 1)
    const b = known.find((x) => placeSlug(x) === rest)
    const to = b ?? plainCity(rest.split('-').map((w) => w.charAt(0).toLocaleUpperCase('tr-TR') + w.slice(1)).join(' '))
    return { from: a, to }
  }
  const parts = route.split('-')
  if (parts.length < 2) return null
  const cap = (w: string): string => w.charAt(0).toLocaleUpperCase('tr-TR') + w.slice(1)
  return { from: plainCity(cap(parts[0] ?? '')), to: plainCity(parts.slice(1).map(cap).join(' ')) }
}

/** Uçuş ürünü bu yere mi ait? ("İstanbul (IST)" gibi metinle karşılaştırır) */
export function flightMatchesPlace(productPlace: string | undefined, p: PlaceOption): boolean {
  if (!productPlace) return false
  if (p.kind === 'airport') return airportCode(productPlace) === p.code
  return placeKey(productPlace).startsWith(placeKey(p.city))
}

/** Uçuş sonuç sayfasının adresi */
export function flightSearchPath(fromSlug: string, toSlug: string, date: string): string {
  return `/ucak-bileti/tek-yon/${fromSlug}-${toSlug}/${date}`
}

/** Sepetteki uçuşun sonuç sayfası adresi ("Değiştir" bağlantısı). from/to "İstanbul (IST)" biçimindedir. */
export function flightPathForProduct(p: { from?: string; to?: string; date?: string }): string {
  if (!p.from || !p.to || !p.date) return '/ucak-bileti'
  return flightSearchPath(placeSlug(placeForCity('flight', cityName(p.from))), placeSlug(placeForCity('flight', cityName(p.to))), p.date)
}
