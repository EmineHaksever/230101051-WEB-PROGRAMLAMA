// Örnek katalog verisini üretir: server-api/data/*.json
// Çalıştırma: npx tsx scripts/generate-data.ts
// Aynı tohum (seed) her çalıştırmada aynı veriyi verir. Fiyatlar, tarihler ve yorumlar örnektir, gerçek değildir.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Banner, Brand, Campaign, Category, City, Product, ProductType, ProductVariant, Review } from '../types/catalog'
import { slugify } from '../utils/text'

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'server-api', 'data')

// --- Sabit tohumlu rastgele sayı üreteci (mulberry32) ---
let seed = 20261218
function rand(): number {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const int = (min: number, max: number): number => Math.floor(rand() * (max - min + 1)) + min
const pick = <T>(list: readonly T[]): T => list[Math.floor(rand() * list.length)] as T
const round10 = (n: number): number => Math.round(n / 10) * 10
const rating = (): number => Math.round((3.6 + rand() * 1.35) * 10) / 10

// --- Fotoğraflar (Pexels kimlikleri) ---
const ph = {
  resort: [9119785, 9119784, 11437918, 16574324, 10923534, 37146574, 15490065, 37610710, 2259226, 28855455, 756078, 9119740, 14022383, 1295408, 6821435],
  beachHotel: [36477914, 31384748, 39480585, 39592438, 36477913, 36386661, 10256408, 16144950, 4089908],
  cityHotel: [20577783, 13620086, 8175409, 30539164, 32021575, 38624798, 36916378, 18651505],
  room: [6186810, 5461582, 39447847, 19988067, 40624618, 6899448, 34496715, 97083, 2889618, 40756968, 279805, 34496702],
  plane: [9129698, 36052981, 5511881, 38150772, 32622831, 29428400, 38307064, 31747112],
  bus: [40919466, 16493419, 29586609, 16962781, 40180647],
  busInterior: [7349013],
  ferry: [18175885, 37476511, 36713765, 28456023, 38602955, 18270555, 11019364],
  carRoad: [17612417, 39211565, 31086901],
  city: {
    Antalya: [22921961, 39648346, 34131694, 18961889],
    Bodrum: [34342668, 39328126, 7849160],
    İstanbul: [28764621, 20577444, 37741052, 39978161],
    Fethiye: [38451492, 36852425, 31627857],
    Marmaris: [8922613, 30981667, 731213],
    Kapadokya: [10244848, 27275527, 14524976, 13344615],
    Pamukkale: [32473828, 31627886],
    Trabzon: [18754594, 30861922, 27076572],
    İzmir: [27419734, 38087940, 11055642],
    Ankara: [29043804, 17141925, 19327749],
    Mardin: [8301941, 35289177],
    Yunanistan: [1010657, 3264723, 6174897, 34414237]
  } as Record<string, number[]>
}
const cityPhotos = (city: string): number[] => ph.city[city] ?? ph.city.Antalya ?? []

// --- Markalar ---
const brandSeeds: Array<Omit<Brand, 'productCount'>> = [
  { slug: 'turk-hava-yollari', name: 'Türk Hava Yolları', type: 'flight', code: 'TK', color: '#c8102e', description: 'Geniş iç ve dış hat ağıyla bilinen havayolu. Örnek veride tam hizmetli tarife paketleriyle yer alır.', rating: 4.6 },
  { slug: 'pegasus', name: 'Pegasus', type: 'flight', code: 'PC', color: '#f5a300', description: 'Uygun fiyatlı uçuşlarıyla öne çıkan havayolu. Bagaj ve koltuk seçimi pakete göre değişir.', rating: 4.2 },
  { slug: 'ajet', name: 'AJet', type: 'flight', code: 'VF', color: '#1d3f8f', description: 'İç hatlarda sık seferli, ekonomik tarifeli havayolu.', rating: 4.3 },
  { slug: 'sunexpress', name: 'SunExpress', type: 'flight', code: 'XQ', color: '#f28c00', description: 'Tatil bölgelerine ve Avrupa şehirlerine uçan havayolu.', rating: 4.4 },
  { slug: 'rixos', name: 'Rixos', type: 'hotel', code: 'RX', color: '#96733e', description: 'Antalya ve Ege kıyılarında tatil otelleri işletir.', rating: 4.2 },
  { slug: 'hilton', name: 'Hilton', type: 'hotel', code: 'HI', color: '#002f61', description: 'Şehir otelleri ve tatil tesisleriyle Türkiye’de hizmet verir.', rating: 4.3 },
  { slug: 'wyndham', name: 'Wyndham', type: 'hotel', code: 'WY', color: '#00549f', description: 'Türkiye’de farklı markalar altında konaklama seçenekleri sunar.', rating: 4.4 },
  { slug: 'kempinski', name: 'Kempinski', type: 'hotel', code: 'KE', color: '#5a4632', description: 'İstanbul ve Bodrum’da lüks otelleri bulunan zincir.', rating: 4.7 },
  { slug: 'swissotel', name: 'Swissôtel', type: 'hotel', code: 'SW', color: '#b12232', description: 'İstanbul ve Bodrum dahil çeşitli merkezlerde otelleri bulunur.', rating: 4.6 },
  { slug: 'bagimsiz-oteller', name: 'Bağımsız Oteller', type: 'hotel', code: 'BO', color: '#276958', description: 'Katalogda ayrı bir zincir altında listelenmeyen tesisler.', rating: 4.7 },
  { slug: 'pamukkale-turizm', name: 'Pamukkale Turizm', type: 'bus', code: 'PT', color: '#da1429', description: 'Ege şehirlerini diğer bölgelerle bağlayan otobüs seferleri sunar.', rating: 4.2 },
  { slug: 'metro-turizm', name: 'Metro Turizm', type: 'bus', code: 'MT', color: '#183e90', description: 'Türkiye genelinde şehirler arası yolcu taşır.', rating: 4.3 },
  { slug: 'kamil-koc', name: 'Kamil Koç', type: 'bus', code: 'KK', color: '#064788', description: 'Büyükşehirler ve ilçeler arasında otobüs seferleri düzenler.', rating: 4.4 },
  { slug: 'nilufer-turizm', name: 'Nilüfer Turizm', type: 'bus', code: 'NT', color: '#174a89', description: 'Bursa bağlantılı hatlarda şehirler arası yolcu taşır.', rating: 4.5 },
  { slug: 'varan-turizm', name: 'Varan Turizm', type: 'bus', code: 'VT', color: '#18365b', description: 'İstanbul ve Ankara dahil büyükşehirler arasında sefer düzenler.', rating: 4.6 },
  { slug: 'efe-tur', name: 'Efe Tur', type: 'bus', code: 'ET', color: '#007d55', description: 'Kocaeli bağlantılı şehirler arası otobüs seferleri sunar.', rating: 4.7 },
  { slug: 'avis', name: 'Avis', type: 'car', code: 'AV', color: '#d4002a', description: 'Şehir ve havalimanı ofislerinde araç kiralama hizmeti sunar.', rating: 4.2 },
  { slug: 'budget', name: 'Budget', type: 'car', code: 'BU', color: '#ed6500', description: 'Türkiye’de günlük araç kiralama seçenekleri sunar.', rating: 4.3 },
  { slug: 'garenta', name: 'Garenta', type: 'car', code: 'GA', color: '#ee681e', description: 'Havalimanları ve şehir merkezlerinde kiralık araç sağlar.', rating: 4.4 },
  { slug: 'enterprise', name: 'Enterprise', type: 'car', code: 'EN', color: '#006747', description: 'Farklı sınıflarda binek araç kiralama hizmeti verir.', rating: 4.5 },
  { slug: 'europcar', name: 'Europcar', type: 'car', code: 'EC', color: '#007c44', description: 'Türkiye’deki ofislerinden kiralık araç teslimi yapar.', rating: 4.6 },
  { slug: 'ido', name: 'İDO', type: 'ferry', code: 'İDO', color: '#0067ac', description: 'Marmara Denizi’nde yolcu ve araç taşır.', rating: 4.7 },
  { slug: 'budo', name: 'BUDO', type: 'ferry', code: 'BU', color: '#004985', description: 'İstanbul ile Mudanya arasında deniz otobüsü seferleri düzenler.', rating: 4.2 },
  { slug: 'gestas', name: 'GESTAŞ', type: 'ferry', code: 'GS', color: '#005594', description: 'Çanakkale Boğazı ve ada hatlarında feribot işletir.', rating: 4.3 },
  { slug: 'erturk-lines', name: 'Ertürk Lines', type: 'ferry', code: 'EL', color: '#005c99', description: 'Çeşme ile Sakız Adası arasında sefer düzenler.', rating: 4.4 },
  { slug: 'titanic-hotels', name: 'Titanic Hotels', type: 'hotel', code: 'TH', color: '#14335c', description: 'Antalya ve Bodrum’da tatil tesisleri bulunur.', rating: 4.5 },
  { slug: 'the-marmara', name: 'The Marmara', type: 'hotel', code: 'TM', color: '#af3427', description: 'Şehir ve tatil otelleri işletir.', rating: 4.4 },
  { slug: 'liberty-hotels', name: 'Liberty Hotels', type: 'hotel', code: 'LH', color: '#007778', description: 'Fethiye kıyılarında konaklama hizmeti sunar.', rating: 4.6 }
]

// --- Kategoriler ---
const categorySeeds: Array<Omit<Category, 'productCount'>> = [
  { slug: 'ucak-bileti', name: 'Uçak Bileti', type: 'flight', icon: 'plane', description: 'İç ve dış hat uçuşlarını karşılaştır, sana uyan tarifeyi seç.', photo: 9129698 },
  { slug: 'otel', name: 'Otel', type: 'hotel', icon: 'bed', description: 'Deniz kenarından şehir merkezine, her bütçeye uygun konaklama.', photo: 16574324 },
  { slug: 'otobus-bileti', name: 'Otobüs Bileti', type: 'bus', icon: 'bus', description: 'Şehirler arası otobüs seferleri ve koltuk seçenekleri.', photo: 40919466 },
  { slug: 'arac-kiralama', name: 'Araç Kiralama', type: 'car', icon: 'car', description: 'Havalimanı ve şehir ofislerinden günlük araç kiralama.', photo: 17612417 },
  { slug: 'feribot-bileti', name: 'Feribot Bileti', type: 'ferry', icon: 'ship', description: 'Ege adaları ve Marmara hatlarında feribot seferleri.', photo: 18175885 },
  { slug: 'yurt-ici-ucuslar', name: 'Yurt İçi Uçuşlar', type: 'flight', parentSlug: 'ucak-bileti', icon: 'plane', description: 'Türkiye içindeki şehirler arası uçuşlar.', photo: 36052981 },
  { slug: 'yurt-disi-ucuslar', name: 'Yurt Dışı Uçuşlar', type: 'flight', parentSlug: 'ucak-bileti', icon: 'takeoff', description: 'Avrupa, Orta Doğu ve KKTC uçuşları.', photo: 5511881 },
  { slug: 'denize-sifir-oteller', name: 'Denize Sıfır Oteller', type: 'hotel', parentSlug: 'otel', icon: 'beach', description: 'Plajına adım atarak ulaşabileceğin oteller.', photo: 36477914 },
  { slug: 'her-sey-dahil-oteller', name: 'Her Şey Dahil Oteller', type: 'hotel', parentSlug: 'otel', icon: 'pool', description: 'Yemek ve içecekleri fiyata dahil tatil otelleri.', photo: 9119785 },
  { slug: 'butik-oteller', name: 'Butik Oteller', type: 'hotel', parentSlug: 'otel', icon: 'home', description: 'Az odalı, kendine has dekorasyonlu oteller.', photo: 10244848 },
  { slug: 'termal-oteller', name: 'Termal Oteller', type: 'hotel', parentSlug: 'otel', icon: 'spa', description: 'Kaplıca suyu ve spa olanaklı oteller.', photo: 32473828 },
  { slug: 'sehir-otelleri', name: 'Şehir Otelleri', type: 'hotel', parentSlug: 'otel', icon: 'city', description: 'İş ve kısa şehir gezileri için merkezi oteller.', photo: 20577783 },
  { slug: 'gece-seferleri', name: 'Gece Seferleri', type: 'bus', parentSlug: 'otobus-bileti', icon: 'bus', description: 'Akşam yola çıkıp sabah varan otobüs seferleri.', photo: 16962781 },
  { slug: 'ekonomik-araclar', name: 'Ekonomik Araçlar', type: 'car', parentSlug: 'arac-kiralama', icon: 'car', description: 'Düşük yakıt tüketimli, şehir içine uygun araçlar.', photo: 31086901 },
  { slug: 'suv-ve-genis-araclar', name: 'SUV ve Geniş Araçlar', type: 'car', parentSlug: 'arac-kiralama', icon: 'car', description: 'Kalabalık aileler ve uzun yol için geniş araçlar.', photo: 39211565 },
  { slug: 'yunan-adalari', name: 'Yunan Adaları Feribotları', type: 'ferry', parentSlug: 'feribot-bileti', icon: 'ship', description: 'Çeşme ile Sakız Adası arasındaki seferler.', photo: 1010657 }
]

const products: Product[] = []
let nextId = 1
const newId = (): string => `p-${String(nextId++).padStart(3, '0')}`
const createdAt = (): string => `2026-${String(int(9, 12)).padStart(2, '0')}-${String(int(1, 28)).padStart(2, '0')}T10:00:00.000Z`
const tripDate = (i: number): string => {
  const day = 5 + (i % 24)
  return `2027-01-${String(day).padStart(2, '0')}`
}
const hhmm = (minutes: number): string => `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
const dur = (minutes: number): string => `${Math.floor(minutes / 60)}s ${String(minutes % 60).padStart(2, '0')}dk`
const maybeOld = (price: number): number | undefined => (rand() < 0.4 ? round10(price * (1.15 + rand() * 0.25)) : undefined)
const tagsFor = (): string[] => {
  const t: string[] = []
  if (rand() < 0.25) t.push('son-dakika')
  if (rand() < 0.3) t.push('firsat')
  return t
}

// --- Uçuşlar ---
const airports: Record<string, string> = {
  IST: 'İstanbul', SAW: 'İstanbul', ESB: 'Ankara', ADB: 'İzmir', AYT: 'Antalya', TZX: 'Trabzon', BJV: 'Bodrum', DLM: 'Dalaman',
  ERZ: 'Erzurum', NAV: 'Kapadokya', GZT: 'Gaziantep', ASR: 'Kayseri', VAN: 'Van', ADA: 'Adana',
  LHR: 'Londra', CDG: 'Paris', AMS: 'Amsterdam', BER: 'Berlin', DXB: 'Dubai', FCO: 'Roma', BCN: 'Barselona', ECN: 'Lefkoşa'
}
const domestic: Array<[string, string, number]> = [
  ['IST', 'AYT', 75], ['SAW', 'AYT', 70], ['IST', 'ADB', 65], ['SAW', 'ADB', 60], ['IST', 'ESB', 65], ['IST', 'TZX', 110], ['ESB', 'AYT', 70],
  ['IST', 'BJV', 75], ['IST', 'DLM', 75], ['ADB', 'ESB', 70], ['IST', 'ERZ', 115], ['IST', 'NAV', 75], ['SAW', 'GZT', 105], ['IST', 'ASR', 85],
  ['IST', 'VAN', 130], ['SAW', 'ADA', 95], ['ESB', 'IST', 65], ['AYT', 'IST', 75], ['ADB', 'IST', 65], ['TZX', 'IST', 110], ['ESB', 'ADB', 70], ['IST', 'GZT', 105]
]
const international: Array<[string, string, number]> = [
  ['IST', 'LHR', 245], ['IST', 'CDG', 225], ['IST', 'AMS', 220], ['IST', 'BER', 175], ['IST', 'DXB', 255], ['IST', 'FCO', 155], ['IST', 'BCN', 225], ['SAW', 'ECN', 85], ['SAW', 'BER', 180], ['AYT', 'AMS', 245]
]
const domesticAirlines = ['turk-hava-yollari', 'pegasus', 'ajet', 'sunexpress']
const intlAirlines = ['turk-hava-yollari', 'pegasus', 'sunexpress']

function flightVariants(base: number, international: boolean): ProductVariant[] {
  return [
    { id: 'ekonomik', name: 'Ekonomik', description: 'Yalnızca kabin bagajı', price: base, features: ['8 kg kabin bagajı', 'Koltuk seçimi ücretli', 'Değişiklik yapılamaz'] },
    { id: 'avantajli', name: 'Avantajlı', description: 'Bagaj ve koltuk seçimi dahil', price: round10(base * 1.35), features: ['8 kg kabin bagajı', international ? '23 kg bagaj' : '20 kg bagaj', 'Standart koltuk seçimi', 'Ücretli değişiklik'] },
    { id: 'esnek', name: 'Esnek', description: 'Ücretsiz değişiklik ve iade', price: round10(base * 1.7), features: ['8 kg kabin bagajı', international ? '30 kg bagaj' : '25 kg bagaj', 'Ücretsiz koltuk seçimi', 'Ücretsiz değişiklik', 'İade hakkı'] }
  ]
}

function addFlight(route: [string, string, number], isIntl: boolean, index: number): void {
  const [fromCode, toCode, minutes] = route
  const from = airports[fromCode] ?? fromCode
  const to = airports[toCode] ?? toCode
  const brandSlug = pick(isIntl ? intlAirlines : domesticAirlines)
  const start = int(6, 22) * 60 + pick([0, 15, 30, 45])
  const base = round10(isIntl ? int(2900, 6800) : int(950, 2600))
  const date = tripDate(index)
  const brand = brandSeeds.find((b) => b.slug === brandSlug)
  const id = newId()
  products.push({
    id,
    slug: slugify(`${from}-${to}-${fromCode}-${toCode}-${id}`),
    type: 'flight',
    title: `${from} (${fromCode}) → ${to} (${toCode})`,
    subtitle: `${brand?.name ?? ''} · Direkt uçuş`,
    brandSlug,
    categorySlugs: ['ucak-bileti', isIntl ? 'yurt-disi-ucuslar' : 'yurt-ici-ucuslar'],
    city: to,
    from: `${from} (${fromCode})`,
    to: `${to} (${toCode})`,
    date,
    time: hhmm(start),
    arrivalTime: hhmm(start + minutes),
    duration: dur(minutes),
    price: base,
    oldPrice: maybeOld(base),
    unit: 'kişi',
    rating: rating(),
    reviewCount: 0,
    photos: [pick(ph.plane), ...cityPhotos(to).slice(0, 2), pick(ph.plane)].filter((p, i, a) => a.indexOf(p) === i),
    variants: flightVariants(base, isIntl),
    features: ['Direkt uçuş', 'Online check-in', isIntl ? 'Pasaport gerekir' : 'Kimlikle seyahat', 'Anında e-bilet'],
    description: `${from} ile ${to} arasında ${dur(minutes)} süren direkt uçuş. Üç tarife paketinden birini seçerek bagaj hakkını ve değişiklik esnekliğini belirleyebilirsin. Bilet, ödeme tamamlandığında e-posta adresine gönderilir (demo).`,
    stock: int(2, 40),
    popularity: int(40, 100),
    tags: tagsFor(),
    createdAt: createdAt()
  })
}
domestic.forEach((r, i) => addFlight(r, false, i))
international.forEach((r, i) => addFlight(r, true, i + 3))

// --- Oteller ---
// Oteller turna.com şehir sayfalarındaki gerçek otellerdir: [semt, ad, zincir, tür, turna.com adres parçası].
// Fotoğrafları scripts/turna-hotel-photos.json eşlemesinden gelir (otel başına 5 foto, public/images/turna/hotels).
const hotelCities: Record<string, Array<[district: string, name: string, brand: string, kind: 'beach' | 'boutique' | 'city' | 'thermal', turnaSlug: string]>> = {
  Antalya: [
    ['Lara', 'Titanic Deluxe Lara', 'titanic-hotels', 'beach', 'titanic-deluxe-lara'],
    ['Muratpaşa', 'Rixos Downtown Antalya', 'rixos', 'city', 'rixos-downtown-antalya-her-sey-dahil-the-land-of-legends-erisimi'],
    ['Konyaaltı', 'Ramada Plaza by Wyndham Antalya', 'wyndham', 'city', 'ramada-plaza-by-wyndham-antalya'],
    ['Belek', 'Rixos Premium Belek', 'rixos', 'beach', 'rixos-premium-belek-the-land-of-legends-erisimi'],
    ['Lara', 'Limak Lara De Luxe', 'bagimsiz-oteller', 'beach', 'limak-lara-de-luxe-hotel-all-inclusive'],
    ['Kundu', 'Mardan Palace', 'bagimsiz-oteller', 'beach', 'mardan-palace']
  ],
  Bodrum: [
    ['Torba', 'Rixos Premium Bodrum', 'rixos', 'beach', 'rixos-premium-bodrum'],
    ['Torba', 'DoubleTree by Hilton Bodrum Işıl Club Resort', 'hilton', 'beach', 'doubletree-by-hilton-bodrum-isil-club-ultra-her-sey-dahil'],
    ['Kızılağaç', 'Kempinski Hotel Barbaros Bay Bodrum', 'kempinski', 'beach', 'kempinski-hotel-barbaros-bay'],
    ['Türkbükü', 'Kuum Hotel & Spa', 'bagimsiz-oteller', 'beach', 'kuum-hotel-spa'],
    ['Turgutreis', 'Swissôtel Resort Bodrum Beach', 'swissotel', 'beach', 'swissotel-resort-bodrum-beach'],
    ['Merkez', 'The Marmara Bodrum', 'the-marmara', 'boutique', 'the-marmara-bodrum-adult-only']
  ],
  İstanbul: [
    ['Harbiye', 'Hilton Istanbul Bosphorus', 'hilton', 'city', 'hilton-istanbul-bosphorus'],
    ['Beşiktaş', 'Four Seasons Hotel Istanbul at the Bosphorus', 'bagimsiz-oteller', 'city', 'four-seasons-hotel-istanbul-at-the-bosphorus'],
    ['Beşiktaş', 'Çırağan Palace Kempinski', 'kempinski', 'city', 'ciragan-palace-kempinski'],
    ['Maçka', 'Swissôtel The Bosphorus Istanbul', 'swissotel', 'city', 'swissotel-the-bosphorus-istanbul'],
    ['Beyoğlu', 'Pera Palace Hotel', 'bagimsiz-oteller', 'city', 'pera-palace-hotel'],
    ['Bomonti', 'Hilton Istanbul Bomonti Hotel & Conference Center', 'hilton', 'city', 'hilton-istanbul-bomonti-hotel-conference-center']
  ],
  Fethiye: [
    ['Çalış', 'Liberty Fabay', 'liberty-hotels', 'beach', 'liberty-fabay-her-sey-dahil'],
    ['Kargı Koyu', 'Akra Fethiye Tui Blue Sensatori', 'bagimsiz-oteller', 'beach', 'akra-fethiye-tui-blue-sensatori-all-inclusive'],
    ['Ölüdeniz', 'Club & Hotel Letoonia', 'bagimsiz-oteller', 'beach', 'club-hotel-letoonia'],
    ['Göcek', 'Rixos Premium Göcek', 'rixos', 'beach', 'rixos-premium-gocek-adult-only'],
    ['Çalış', 'Jiva Beach Resort', 'bagimsiz-oteller', 'beach', 'jiva-beach-resort-all-inclusive'],
    ['Kargı Koyu', 'Akra Fethiye The Residence', 'bagimsiz-oteller', 'boutique', 'akra-fethiye-the-residence']
  ],
  Kapadokya: [
    ['Göreme', 'Sultan Cave Suites', 'bagimsiz-oteller', 'boutique', 'sultan-cave-suites'],
    ['Ürgüp', 'Kayakapı Premium Caves Cappadocia', 'bagimsiz-oteller', 'boutique', 'kayakapi-premium-caves-cappadocia'],
    ['Uçhisar', 'Museum Hotel', 'bagimsiz-oteller', 'boutique', 'museum-hotel-relais-chateaux'],
    ['Ürgüp', 'Carus Cappadocia', 'bagimsiz-oteller', 'boutique', 'carus-cappadocia'],
    ['Göreme', 'Artemis Cave Suites', 'bagimsiz-oteller', 'boutique', 'artemis-cave-suites-yalnizca-yetiskinler-icin'],
    ['Uçhisar', 'Argos in Cappadocia', 'bagimsiz-oteller', 'boutique', 'argos-in-cappadocia']
  ],
  Marmaris: [
    ['Hisarönü', 'D Maris Bay', 'bagimsiz-oteller', 'beach', 'd-maris-bay'],
    ['İçmeler', 'Labranda Mares Marmaris', 'bagimsiz-oteller', 'beach', 'labranda-mares-marmaris-all-inclusive'],
    ['Kumlubük', 'Marmaris Bay Resort', 'bagimsiz-oteller', 'beach', 'marmaris-bay-resort-sadece-yetiskinler-icin'],
    ['Selimiye', 'Loca Hill Selimiye', 'bagimsiz-oteller', 'boutique', 'loca-hill'],
    ['Selimiye', 'Masal Tatil Evi Selimiye', 'bagimsiz-oteller', 'boutique', 'masal-tatil-evi'],
    ['Merkez', 'Zuhat Otel', 'bagimsiz-oteller', 'boutique', 'zuhat-otel']
  ],
  Pamukkale: [
    ['Karahayıt', 'Ladik Hotel & Thermal', 'bagimsiz-oteller', 'thermal', 'ladik-hotel-thermal'],
    ['Karahayıt', 'Herakles Termal Otel', 'bagimsiz-oteller', 'thermal', 'herakles-termal-otel']
  ]
}
const turnaHotelPhotos: Record<string, Array<{ id: number }>> = JSON.parse(readFileSync(new URL('./turna-hotel-photos.json', import.meta.url), 'utf8'))

const boards = ['Her Şey Dahil', 'Oda Kahvaltı', 'Yarım Pansiyon']
const hotelFacilities = ['Ücretsiz Wi-Fi', 'Açık havuz', 'Kapalı havuz', 'Spa', 'Fitness salonu', 'Otopark', 'Çocuk kulübü', 'Restoran', 'Havalimanı servisi', 'Plaj', 'Bar', 'Toplantı salonu']

let hotelIndex = 0
for (const [city, hotels] of Object.entries(hotelCities)) {
  hotels.forEach(([district, name, brandSlug, kind, turnaSlug]) => {
    hotelIndex++
    const isBeach = kind === 'beach'
    const isBoutique = kind === 'boutique'
    const isThermal = kind === 'thermal'
    const board = isBeach ? 'Her Şey Dahil' : isBoutique ? 'Oda Kahvaltı' : pick(boards)
    const base = round10(isBeach ? int(3200, 7800) : isBoutique ? int(2400, 5200) : int(1800, 4600))
    const cats = ['otel']
    if (isBeach) cats.push('denize-sifir-oteller')
    if (board === 'Her Şey Dahil') cats.push('her-sey-dahil-oteller')
    if (isBoutique) cats.push('butik-oteller')
    if (isThermal) cats.push('termal-oteller')
    if (kind === 'city') cats.push('sehir-otelleri')
    const gallery = (turnaHotelPhotos[turnaSlug] ?? []).map((p) => p.id)
    const view = isBeach ? 'Deniz Manzaralı' : city === 'Kapadokya' ? 'Vadi Manzaralı' : 'Bahçe Manzaralı'
    const facilities = [...new Set([isBeach ? 'Plaj' : 'Restoran', 'Ücretsiz Wi-Fi', pick(hotelFacilities), pick(hotelFacilities), pick(hotelFacilities), isThermal ? 'Termal havuz' : 'Otopark'])]
    const id = newId()
    products.push({
      id,
      slug: slugify(`${name}-${id}`),
      type: 'hotel',
      title: name,
      subtitle: `${city}, ${district} · ${board}`,
      brandSlug,
      categorySlugs: cats,
      city,
      price: base,
      oldPrice: maybeOld(base),
      unit: 'gece',
      rating: rating(),
      reviewCount: 0,
      photos: gallery,
      variants: [
        { id: 'standart', name: 'Standart Oda', description: `2 yetişkin · ${board}`, price: base, features: ['Çift kişilik yatak', 'Klima', 'Minibar', 'Ücretsiz iptal (7 gün öncesine kadar)'] },
        { id: 'manzarali', name: `${view} Oda`, description: `2 yetişkin · ${board}`, price: round10(base * 1.25), features: ['Balkon', view, 'Klima', 'Ücretsiz iptal (7 gün öncesine kadar)'] },
        { id: 'aile', name: 'Aile Odası', description: `2 yetişkin + 2 çocuk · ${board}`, price: round10(base * 1.55), features: ['İki ayrı yatak odası', '45 m²', 'Çocuklar için ek yatak', 'İade edilemez'] },
        { id: 'suit', name: 'Suit', description: `2 yetişkin · ${board}`, price: round10(base * 2.1), features: ['Oturma alanı', 'Jakuzi', view, 'Geç çıkış', 'Ücretsiz iptal (3 gün öncesine kadar)'] }
      ],
      features: [board, ...facilities],
      description: `${name}, ${city} ${district} bölgesinde yer alan örnek bir ${isBoutique ? 'butik otel' : isBeach ? 'tatil oteli' : 'otel'}. ${isBeach ? 'Özel plajı ve havuzlarıyla deniz tatili için tasarlandı.' : isThermal ? 'Termal havuzları ve spa merkeziyle dinlenmek isteyenlere uygun.' : isBoutique ? 'Az odalı yapısıyla sakin bir konaklama sunar.' : 'Şehrin önemli noktalarına kısa mesafede.'} Fiyatlar 1 gece ve 2 yetişkin içindir; oda tipini seçerek toplam tutarı görebilirsin.`,
      stock: int(1, 12),
      popularity: int(40, 100),
      tags: tagsFor(),
      createdAt: createdAt()
    })
  })
}

// --- Otobüs seferleri ---
const busRoutes: Array<[string, string, number]> = [
  ['İstanbul', 'Ankara', 330], ['İstanbul', 'İzmir', 420], ['Ankara', 'İzmir', 480], ['İstanbul', 'Antalya', 660], ['Ankara', 'Antalya', 510],
  ['İstanbul', 'Bursa', 150], ['İzmir', 'Antalya', 450], ['Ankara', 'Trabzon', 690], ['İstanbul', 'Trabzon', 960], ['Ankara', 'Kapadokya', 240],
  ['İstanbul', 'Eskişehir', 300], ['Ankara', 'Konya', 210], ['İzmir', 'Bodrum', 225], ['Antalya', 'Fethiye', 240], ['İstanbul', 'Samsun', 690],
  ['Ankara', 'Adana', 420], ['İzmir', 'Muğla', 240], ['Ankara', 'İstanbul', 330]
]
const busBrands = ['varan-turizm', 'pamukkale-turizm', 'kamil-koc', 'metro-turizm', 'kamil-koc', 'nilufer-turizm']
busRoutes.forEach(([from, to, minutes], i) => {
  const start = pick([7 * 60, 9 * 60 + 30, 12 * 60, 15 * 60 + 30, 21 * 60, 22 * 60 + 30, 23 * 60 + 45])
  const night = start >= 21 * 60
  const base = round10(int(450, 1250) * (minutes > 500 ? 1.4 : 1))
  const brandSlug = busBrands[i] ?? (/Trabzon|Samsun/.test(to) ? 'metro-turizm' : to === 'İstanbul' ? 'efe-tur' : /Bodrum|Muğla|Fethiye|Antalya/.test(to) ? 'pamukkale-turizm' : 'kamil-koc')
  const brand = brandSeeds.find((b) => b.slug === brandSlug)
  const id = newId()
  products.push({
    id,
    slug: slugify(`${from}-${to}-otobus-${id}`),
    type: 'bus',
    title: `${from} → ${to}`,
    subtitle: `${brand?.name ?? ''} · 2+1 koltuk`,
    brandSlug,
    categorySlugs: ['otobus-bileti', ...(night ? ['gece-seferleri'] : [])],
    city: to,
    from,
    to,
    date: tripDate(i + 2),
    time: hhmm(start),
    arrivalTime: hhmm(start + minutes),
    duration: dur(minutes),
    price: base,
    oldPrice: maybeOld(base),
    unit: 'kişi',
    rating: rating(),
    reviewCount: 0,
    photos: [pick(ph.bus), ph.busInterior[0] ?? 0, ...cityPhotos(to).slice(0, 1)].filter((p, k, a) => p > 0 && a.indexOf(p) === k),
    variants: [
      { id: 'standart', name: 'Standart Koltuk', description: '2+1 düzen, çift koltuk', price: base, features: ['Koltuk ekranı', 'İkram servisi', 'USB şarj'] },
      { id: 'tekli', name: 'Tekli Koltuk', description: 'Yanında kimse oturmaz', price: round10(base * 1.12), features: ['Tekli koltuk', 'Koltuk ekranı', 'İkram servisi', 'USB şarj'] },
      { id: 'on-sira', name: 'Ön Sıra Geniş Koltuk', description: 'Daha fazla diz mesafesi', price: round10(base * 1.25), features: ['Geniş diz mesafesi', 'Tekli koltuk', 'Öncelikli bagaj'] }
    ],
    features: ['2+1 koltuk düzeni', 'Wi-Fi', 'İkram', night ? 'Gece seferi' : 'Gündüz seferi', 'Mobil bilet'],
    description: `${from} – ${to} arası yaklaşık ${dur(minutes)} süren otobüs seferi. Koltuk tipini seçip yolcu sayısını belirleyebilirsin. Biniş yeri ve peron bilgisi biletinde yazar (demo).`,
    stock: int(3, 30),
    popularity: int(30, 95),
    tags: tagsFor(),
    createdAt: createdAt()
  })
})

// --- Araç kiralama ---
const carModels: Array<{ model: string; group: 'Ekonomik' | 'Orta' | 'SUV'; transmission: string; fuel: string; seats: number; price: number; photo: number }> = [
  { model: 'Fiat Egea', group: 'Ekonomik', transmission: 'Manuel', fuel: 'Dizel', seats: 5, price: 950, photo: 9544521 },
  { model: 'Renault Clio', group: 'Ekonomik', transmission: 'Manuel', fuel: 'Benzin', seats: 5, price: 900, photo: 8886306 },
  { model: 'Hyundai i20', group: 'Ekonomik', transmission: 'Otomatik', fuel: 'Benzin', seats: 5, price: 1050, photo: 17156941 },
  { model: 'Peugeot 208', group: 'Ekonomik', transmission: 'Otomatik', fuel: 'Benzin', seats: 5, price: 1100, photo: 18471354 },
  { model: 'Toyota Corolla', group: 'Orta', transmission: 'Otomatik', fuel: 'Hibrit', seats: 5, price: 1450, photo: 37620310 },
  { model: 'Renault Megane', group: 'Orta', transmission: 'Otomatik', fuel: 'Dizel', seats: 5, price: 1350, photo: 6747183 },
  { model: 'Honda Civic', group: 'Orta', transmission: 'Otomatik', fuel: 'Benzin', seats: 5, price: 1600, photo: 25637367 },
  { model: 'Volkswagen Golf', group: 'Orta', transmission: 'Otomatik', fuel: 'Benzin', seats: 5, price: 1550, photo: 12992872 },
  { model: 'Dacia Duster', group: 'SUV', transmission: 'Manuel', fuel: 'Dizel', seats: 5, price: 1500, photo: 19923026 },
  { model: 'Nissan Qashqai', group: 'SUV', transmission: 'Otomatik', fuel: 'Benzin', seats: 5, price: 1900, photo: 16120530 },
  { model: 'Peugeot 3008', group: 'SUV', transmission: 'Otomatik', fuel: 'Dizel', seats: 5, price: 2100, photo: 10561897 },
  { model: 'Togg T10X', group: 'SUV', transmission: 'Otomatik', fuel: 'Elektrik', seats: 5, price: 2600, photo: 20220301 }
]
const carLocations = ['İstanbul Havalimanı', 'Sabiha Gökçen Havalimanı', 'Antalya Havalimanı', 'İzmir Adnan Menderes Havalimanı', 'Ankara Esenboğa Havalimanı', 'Dalaman Havalimanı']
const locationCity: Record<string, string> = { 'İstanbul Havalimanı': 'İstanbul', 'Sabiha Gökçen Havalimanı': 'İstanbul', 'Antalya Havalimanı': 'Antalya', 'İzmir Adnan Menderes Havalimanı': 'İzmir', 'Ankara Esenboğa Havalimanı': 'Ankara', 'Dalaman Havalimanı': 'Fethiye' }
carModels.forEach((car, i) => {
  const location = carLocations[i % carLocations.length] ?? ''
  const brandSlug = ['avis', 'budget', 'garenta', 'enterprise', 'europcar'][i % 5] ?? 'avis'
  const base = round10(car.price * (0.9 + rand() * 0.25))
  const id = newId()
  products.push({
    id,
    slug: slugify(`${car.model}-${location}-${id}`),
    type: 'car',
    title: `${car.model} veya benzeri`,
    subtitle: `${location} · ${car.group} · ${car.transmission}`,
    brandSlug,
    categorySlugs: ['arac-kiralama', car.group === 'SUV' ? 'suv-ve-genis-araclar' : 'ekonomik-araclar'],
    city: locationCity[location] ?? 'İstanbul',
    from: location,
    price: base,
    oldPrice: maybeOld(base),
    unit: 'gün',
    rating: rating(),
    reviewCount: 0,
    photos: [car.photo, pick(ph.carRoad)],
    variants: [
      { id: 'temel', name: 'Temel Güvence', description: 'Zorunlu trafik sigortası ve kasko', price: base, features: ['Kasko (muafiyetli)', 'Trafik sigortası', 'Sınırsız kilometre'] },
      { id: 'tam', name: 'Tam Güvence', description: 'Muafiyetsiz kasko ve lastik-cam', price: round10(base * 1.3), features: ['Muafiyetsiz kasko', 'Lastik, cam, far güvencesi', 'Sınırsız kilometre'] },
      { id: 'tam-ek-surucu', name: 'Tam Güvence + Ek Sürücü', description: 'İkinci sürücü dahil', price: round10(base * 1.45), features: ['Muafiyetsiz kasko', 'Ek sürücü', 'Lastik, cam, far güvencesi', 'Sınırsız kilometre'] }
    ],
    features: [car.transmission, car.fuel, `${car.seats} koltuk`, 'Klima', 'Havalimanında teslim'],
    description: `${car.model} ya da aynı sınıftan bir araç. ${location} ofisinden teslim alıp aynı noktaya bırakırsın. Fiyat 1 gün içindir; gün sayısını adet olarak seçebilirsin. Sürücünün en az 2 yıllık ehliyeti olmalıdır (örnek koşul).`,
    stock: int(1, 8),
    popularity: int(30, 90),
    tags: tagsFor(),
    createdAt: createdAt()
  })
})

// --- Feribot seferleri ---
const ferryLines: Array<[string, string, number, number, string]> = [
  ['Sakız', 'Çeşme', 40, 1250, 'erturk-lines'],
  ['Çeşme', 'Sakız', 40, 1350, 'erturk-lines'],
  ['İstanbul', 'Yalova', 85, 550, 'ido'],
  ['Yalova', 'İstanbul', 85, 550, 'ido'],
  ['Kabatepe', 'Gökçeada', 75, 400, 'gestas'],
  ['Çanakkale', 'Kilitbahir', 15, 150, 'gestas'],
  ['Bursa', 'İstanbul', 100, 450, 'budo'],
  ['İstanbul', 'Bursa', 100, 450, 'budo'],
  ['Eskihisar', 'Topçular', 25, 380, 'ido'],
  ['Gelibolu', 'Lapseki', 25, 260, 'gestas']
]
ferryLines.forEach(([from, to, minutes, price, brandSlug], i) => {
  const greek = brandSlug === 'erturk-lines'
  const start = pick([8 * 60 + 30, 9 * 60, 10 * 60 + 30, 13 * 60, 16 * 60 + 30, 18 * 60])
  const base = round10(price * (0.9 + rand() * 0.2))
  const id = newId()
  const cityName = greek ? 'Yunanistan' : from
  products.push({
    id,
    slug: slugify(`${from}-${to}-feribot-${id}`),
    type: 'ferry',
    title: `${from} → ${to}`,
    subtitle: `${greek ? 'Yunan adaları' : brandSlug === 'gestas' ? 'Çanakkale hattı' : 'Marmara hattı'} · ${dur(minutes)}`,
    brandSlug,
    categorySlugs: ['feribot-bileti', ...(greek ? ['yunan-adalari'] : [])],
    city: greek ? to : from,
    from,
    to,
    date: tripDate(i + 6),
    time: hhmm(start),
    arrivalTime: hhmm(start + minutes),
    duration: dur(minutes),
    price: base,
    oldPrice: maybeOld(base),
    unit: 'kişi',
    rating: rating(),
    reviewCount: 0,
    photos: [ph.ferry[i % ph.ferry.length] ?? 0, ...cityPhotos(cityName).slice(0, 2)].filter((p, k, a) => p > 0 && a.indexOf(p) === k),
    variants: [
      { id: 'ekonomi', name: 'Ekonomi Koltuk', description: 'Kapalı salonda koltuk', price: base, features: ['Kapalı salon', 'El bagajı'] },
      { id: 'business', name: 'Business Koltuk', description: 'Geniş koltuk ve ikram', price: round10(base * 1.4), features: ['Geniş koltuk', 'İkram', 'Öncelikli biniş'] },
      ...(brandSlug === 'gestas' || from === 'Eskihisar' ? [{ id: 'aracli', name: 'Araçlı Geçiş', description: '1 otomobil + 1 yolcu', price: round10(base * 2.2), features: ['Otomobil taşıma', '1 yolcu dahil', 'Araç güvertesi'] }] : [])
    ],
    features: [greek ? 'Pasaport veya vize gerekebilir' : 'Kimlikle seyahat', 'Açık güverte', 'Kafeterya', 'Online bilet'],
    description: `${from} limanından ${to} limanına yaklaşık ${dur(minutes)} süren feribot seferi. ${greek ? 'Yurt dışı geçişlerde pasaport kontrolü için limana en az 1 saat önce gelmen önerilir (örnek bilgi).' : 'Sefer saatleri örnektir.'}`,
    stock: int(5, 60),
    popularity: int(25, 85),
    tags: tagsFor(),
    createdAt: createdAt()
  })
})

// --- Yorumlar ---
const authors = ['Ayşe K.', 'Mehmet T.', 'Zeynep A.', 'Can Y.', 'Elif S.', 'Burak D.', 'Selin Ö.', 'Emre G.', 'Deniz B.', 'Merve Ç.', 'Kerem U.', 'İrem P.', 'Onur E.', 'Gizem H.', 'Barış N.']
const reviewTexts: Record<ProductType, Array<[string, string]>> = {
  flight: [
    ['Zamanında kalktı', 'Uçuş tam saatinde kalktı, kabin ekibi ilgiliydi. Bagaj teslimi de hızlıydı.'],
    ['Fiyatına göre iyi', 'Ekonomik paketi seçtim, kabin bagajıyla rahatça yolculuk ettim.'],
    ['Rahat uçuş', 'Uçuş boyunca kitap okuyabildim.'],
    ['Koltuklar rahat', 'Avantajlı paketle koltuk seçebildim, cam kenarı harikaydı.'],
    ['Check-in kolay', 'Online check-in yaptım, havalimanında hiç sıra beklemedim.']
  ],
  hotel: [
    ['Tekrar geleceğiz', 'Odalar temiz, personel güler yüzlüydü. Kahvaltı çeşidi boldu.'],
    ['Konumu çok iyi', 'Konumu gezi planımıza uygundu.'],
    ['Havuz alanı güzel', 'Çocuklar havuzdan çıkmadı.'],
    ['Manzara harika', 'Manzaralı oda aldık, balkondan gün batımını izledik.'],
    ['Fiyat performans', 'Bu fiyata beklediğimizden iyiydi.']
  ],
  bus: [
    ['Rahat yolculuk', '2+1 koltuklar genişti, ikram servisi iki kez geldi.'],
    ['Zamanında vardı', 'Söylenen saatte terminale ulaştık, mola yerleri temizdi.'],
    ['Muavin ilgiliydi', 'Bagajlar düzgün yerleştirildi, yolculuk sorunsuz geçti.'],
    ['Keyifli yolculuk', 'Yol boyunca müzik dinledim.']
  ],
  car: [
    ['Araç tertemizdi', 'Teslim alırken araç temiz ve depo doluydu.'],
    ['Teslim hızlıydı', 'Havalimanı ofisinde 10 dakikada aracı aldık.'],
    ['Benzeri verildi', 'İstediğim model yerine aynı sınıftan başka bir araç verildi, sorun olmadı.'],
    ['Tam güvence iyi oldu', 'Küçük bir çizik oldu ama tam güvence sayesinde ek ödeme çıkmadı.']
  ],
  ferry: [
    ['Deniz sakindi', 'Yolculuk kısa sürdü, açık güvertede manzara çok güzeldi.'],
    ['Kolay biniş', 'Limanda işlemler beklediğimizden hızlı bitti.'],
    ['Güzel manzara', 'Kıyıyı denizden izlemek çok hoştu.'],
    ['Rahat geçiş', 'Yolculuk planımıza uygun bir saat bulduk.']
  ]
}
// --- Popüler otobüs rotalarının ek seferleri ---
// Her rota en az 8 sefer olacak şekilde tamamlanır. rand() kullanılmaz ve kayıtlar sona eklenir: önceki ürünlerin
// kimliği, fiyatı ve yorumları değişmez.
const extraRoutes: Array<[string, string, number]> = [
  ['İstanbul', 'Yalova', 90], ['Yalova', 'İstanbul', 90], ['Bursa', 'İstanbul', 150], ['Bursa', 'Ankara', 330], ['Bursa', 'İzmir', 300],
  ['İzmir', 'İstanbul', 420], ['İzmir', 'Ankara', 480], ['Antalya', 'İstanbul', 660]
]
const departures = [6 * 60, 8 * 60 + 30, 10 * 60, 12 * 60 + 15, 14 * 60, 16 * 60 + 45, 18 * 60 + 30, 20 * 60, 22 * 60, 23 * 60 + 30]
const companies = brandSeeds.filter((b) => b.type === 'bus')
const TRIPS_PER_ROUTE = 8
;[...busRoutes, ...extraRoutes].forEach(([from, to, minutes], r) => {
  const existing = products.filter((p) => p.type === 'bus' && p.from === from && p.to === to)
  const base = existing[0]?.price ?? round10(280 + minutes * 1.1)
  const used = new Set(existing.map((p) => p.time))
  const times = departures.filter((t) => !used.has(hhmm(t)))
  for (let k = 0; k < TRIPS_PER_ROUTE - existing.length; k++) {
    const start = times[k + (r % 2)] ?? times[k]!
    const night = start >= 21 * 60
    const company = companies[(k + r) % companies.length]!
    const total = minutes + (k % 3 === 2 ? 20 : 0)
    const price = round10(base * (0.84 + ((k * 5 + r * 3) % 8) * 0.05))
    const id = newId()
    products.push({
      id,
      slug: slugify(`${from}-${to}-otobus-${id}`),
      type: 'bus',
      title: `${from} → ${to}`,
      subtitle: `${company.name} · 2+1 koltuk`,
      brandSlug: company.slug,
      categorySlugs: ['otobus-bileti', ...(night ? ['gece-seferleri'] : [])],
      city: to,
      from,
      to,
      date: existing[0]?.date ?? tripDate(r),
      time: hhmm(start),
      arrivalTime: hhmm(start + total),
      duration: dur(total),
      price,
      oldPrice: (k + r) % 4 === 0 ? round10(price * 1.2) : undefined,
      unit: 'kişi',
      rating: Math.round((3.8 + ((k * 3 + r) % 11) / 10) * 10) / 10,
      reviewCount: 0,
      photos: [ph.bus[(k + r) % ph.bus.length] ?? 0, ph.busInterior[0] ?? 0, ...cityPhotos(to).slice(0, 1)].filter((p, i, a) => p > 0 && a.indexOf(p) === i),
      variants: [
        { id: 'standart', name: 'Standart Koltuk', description: '2+1 düzen, çift koltuk', price, features: ['Koltuk ekranı', 'İkram servisi', 'USB şarj'] },
        { id: 'tekli', name: 'Tekli Koltuk', description: 'Yanında kimse oturmaz', price: round10(price * 1.12), features: ['Tekli koltuk', 'Koltuk ekranı', 'İkram servisi', 'USB şarj'] },
        { id: 'on-sira', name: 'Ön Sıra Geniş Koltuk', description: 'Daha fazla diz mesafesi', price: round10(price * 1.25), features: ['Geniş diz mesafesi', 'Tekli koltuk', 'Öncelikli bagaj'] }
      ],
      features: ['2+1 koltuk düzeni', 'Wi-Fi', 'İkram', night ? 'Gece seferi' : 'Gündüz seferi', 'Mobil bilet'],
      description: `${from} – ${to} arası yaklaşık ${dur(total)} süren otobüs seferi. Koltuk tipini seçip yolcu sayısını belirleyebilirsin. Biniş yeri ve peron bilgisi biletinde yazar (demo).`,
      stock: 4 + ((k * 7 + r * 5) % 26),
      // Ana sayfa ve popüler sıralama eski ürünlerle kalsın
      popularity: 10 + ((k + r) % 18),
      tags: [],
      createdAt: '2026-09-01T10:00:00.000Z'
    })
  }
})

// Favoriler kartında görünen ek otel özellikleri
products.filter((p) => p.type === 'hotel').forEach((p, i) => {
  const extra = [...(i % 2 === 0 ? ['Havalimanı servisi'] : []), ...(p.categorySlugs.includes('denize-sifir-oteller') ? ['Mavi bayrak'] : []), ...(i % 3 !== 1 ? ['Elektrikli şarj istasyonu'] : [])]
  p.features = [...new Set([...p.features, ...extra])]
})

const reviews: Review[] = []
let reviewNo = 1
for (const product of products) {
  const count = int(2, 6)
  const pool = reviewTexts[product.type]
  for (let k = 0; k < count; k++) {
    const [title, text] = pool[(k + int(0, pool.length - 1)) % pool.length] ?? ['', '']
    reviews.push({
      id: `r-${String(reviewNo++).padStart(4, '0')}`,
      productId: product.id,
      author: pick(authors),
      rating: Math.max(3, Math.min(5, Math.round(product.rating + (rand() - 0.5) * 1.6))),
      title,
      text,
      createdAt: `2026-${String(int(6, 12)).padStart(2, '0')}-${String(int(1, 28)).padStart(2, '0')}T09:00:00.000Z`,
      source: 'api'
    })
  }
  // Ürünün gösterdiği yorum sayısı: listedeki yorumlar + daha önceki (sayılan ama listelenmeyen) yorumlar
  product.reviewCount = count + int(8, 140)
}

// --- Kampanyalar ---
const campaigns: Campaign[] = [
  { slug: 'yurt-ici-otel-2500', title: 'Yurt İçi Otel Rezervasyonlarında 2500 TL İndirim', summary: 'Türkiye\'deki otellerde 2500 TL\'ye varan sepet indirimi.', description: ['OTEL2500 kodunu otel sepetinde kullanarak indirim kazanabilirsin.', 'İndirim, en az 10.000 TL tutarındaki yurt içi otel rezervasyonlarında geçerlidir.'], type: 'hotel', code: 'OTEL2500', discountText: '2500 TL', color: '#0077b6', photo: 16574324, image: '/images/turna/campaigns/yurt-ici-otel.jpg', validUntil: '2027-03-31', terms: ['En az sepet tutarı 10.000 TL\'dir.', 'Kod üye başına bir kez kullanılır.', 'Bu bir demo kampanyadır, gerçek indirim sağlamaz.'], categorySlug: 'otel' },
  { slug: 'arac-kiralamada-yuzde-40', title: 'Araç Kiralamada %40\'a Kadar İndirim', summary: 'Seçili araç kiralama firmalarında yüzde 40\'a varan indirim.', description: ['ARAC40 kodu araç kiralama tutarında yüzde 40 indirim sağlar (en fazla 2.000 TL).'], type: 'car', code: 'ARAC40', discountText: '%40', color: '#ef476f', photo: 17612417, image: '/images/turna/campaigns/arac-40.jpg', validUntil: '2027-01-31', terms: ['En fazla 2.000 TL indirim uygulanır.', 'Bu bir demo kampanyadır, gerçek indirim sağlamaz.'], categorySlug: 'arac-kiralama' },
  { slug: 'yurt-disi-ucus-500', title: 'Yurt Dışı Gidiş-Dönüş Biletlerinde 500 TL İndirim', summary: 'Yurt dışı uçuşlarında sepet başına 500 TL indirim.', description: ['UCUS500 kodunu yurt dışı uçuş sepetinde kullanabilirsin.', 'En az 5.000 TL tutarındaki sepetlerde geçerlidir.'], type: 'flight', code: 'UCUS500', discountText: '500 TL', color: '#1d3f8f', photo: 38150772, image: '/images/turna/campaigns/yurt-disi-ucus-500.webp', validUntil: '2027-02-28', terms: ['En az sepet tutarı 5.000 TL\'dir.', 'Bu bir demo kampanyadır, gerçek indirim sağlamaz.'], categorySlug: 'yurt-disi-ucuslar' },
  { slug: 'termal-hafta-sonu', title: 'Termal Otellerde 2500 TL\'ye Varan İndirim', summary: 'Kaplıca otellerinde kış boyunca indirimli fiyatlar.', description: ['Termal otellerde listelenen fiyatlar kampanya fiyatıdır; ayrıca kod gerekmez.'], type: 'hotel', discountText: '2500 TL\'ye varan', color: '#2a9d8f', photo: 32473828, image: '/images/turna/campaigns/termal-otel.jpg', validUntil: '2027-02-28', terms: ['Kampanya fiyatları ürün sayfasında gösterilir.', 'Bu bir demo kampanyadır, gerçek indirim sağlamaz.'], categorySlug: 'termal-oteller' },
  { slug: 'erken-rezervasyon-otel', title: 'Erken Rezervasyon Otellerinde %50\'ye Varan İndirim', summary: 'Yaz tatilini şimdiden planlayanlara seçili otellerde indirimli fiyatlar.', description: ['Erken rezervasyon fiyatları otel kartında üstü çizili eski fiyatla gösterilir; ayrıca kod gerekmez.'], type: 'hotel', discountText: '%50\'ye varan', color: '#0c4a8f', photo: 9119785, image: '/images/turna/campaigns/erken-rezervasyon-otel.jpg', validUntil: '2027-04-30', terms: ['İndirim oranı otele göre değişir.', 'Bu bir demo kampanyadır, gerçek indirim sağlamaz.'], categorySlug: 'her-sey-dahil-oteller' },
  { slug: 'otobus-60-tl', title: '1200 TL ve Üzeri Otobüs Biletlerinde 60 TL İndirim', summary: 'Otobüs sepetinde 1200 TL ve üzeri alışverişe 60 TL indirim.', description: ['OTOBUS60 koduyla otobüs biletlerinde 60 TL indirim kazanırsın.', 'En az 1.200 TL tutarındaki sepetlerde kullanılabilir.'], type: 'bus', code: 'OTOBUS60', discountText: '60 TL', color: '#e63946', photo: 16962781, image: '/images/turna/campaigns/otobus-60.jpg', validUntil: '2027-03-31', terms: ['En az sepet tutarı 1.200 TL\'dir.', 'Bu bir demo kampanyadır, gerçek indirim sağlamaz.'], categorySlug: 'otobus-bileti' },
  { slug: 'yurt-disi-ucus-200', title: 'Yurt Dışı Uçuşlarında 200 TL İndirim', summary: 'Tek yön yurt dışı biletlerinde sepet başına 200 TL indirim.', description: ['Kampanya fiyatı ödeme adımında sepete yansır (demo).'], type: 'flight', discountText: '200 TL', color: '#1d3f8f', photo: 38150772, image: '/images/turna/campaigns/yurt-disi-ucus-200.webp', validUntil: '2027-02-28', terms: ['Bu bir demo kampanyadır, gerçek indirim sağlamaz.'], categorySlug: 'yurt-disi-ucuslar' },
  { slug: 'yurt-ici-ucus-250', title: 'Yurt İçi Gidiş-Dönüş Biletlerinde 250 TL İndirim', summary: 'Yurt içi gidiş-dönüş uçuşlarında sepet başına 250 TL indirim.', description: ['Kampanya fiyatı ödeme adımında sepete yansır (demo).'], type: 'flight', discountText: '250 TL', color: '#5b3cc4', photo: 5511881, image: '/images/turna/campaigns/yurt-ici-ucus-250.webp', validUntil: '2027-03-31', terms: ['Bu bir demo kampanyadır, gerçek indirim sağlamaz.'], categorySlug: 'yurt-ici-ucuslar' },
  { slug: 'yurt-ici-ucus-100', title: 'Yurt İçi Uçuşlarında 100 TL İndirim', summary: 'Tek yön yurt içi biletlerinde sepet başına 100 TL indirim.', description: ['Kampanya fiyatı ödeme adımında sepete yansır (demo).'], type: 'flight', discountText: '100 TL', color: '#5b3cc4', photo: 5511881, image: '/images/turna/campaigns/yurt-ici-ucus-100.webp', validUntil: '2027-03-31', terms: ['Bu bir demo kampanyadır, gerçek indirim sağlamaz.'], categorySlug: 'yurt-ici-ucuslar' },
  { slug: 'klon-hosgeldin-100', title: 'Tüm Ürünlerde 100 TL Hoş Geldin İndirimi', summary: 'Ürün fark etmeksizin ilk alışverişte 100 TL indirim.', description: ['KLON100 kodu her ürün türünde geçerlidir.', 'En az 1.000 TL tutarındaki sepetlerde kullanılabilir.'], type: 'all', code: 'KLON100', discountText: '100 TL', color: '#0c0a7d', photo: 9129698, validUntil: '2027-06-30', terms: ['En az sepet tutarı 1.000 TL\'dir.', 'Bu bir demo kampanyadır, gerçek indirim sağlamaz.'] },
  { slug: 'son-dakika-firsatlari', title: 'Son Dakika Fırsatları', summary: 'Yakın tarihli seferlerde ve otellerde indirimli fiyatlar.', description: ['"Son dakika" etiketli ürünler bu sayfada toplanır. İndirimli fiyat ürün kartında üstü çizili eski fiyatla gösterilir.'], type: 'all', discountText: 'Son dakika', color: '#f28c00', photo: 29428400, validUntil: '2027-01-31', terms: ['Fiyatlar örnek veridir.'] }
]

// Kupon kuralları (kampanya kodlarıyla aynı): GET /api/coupons/:code
const coupons = [
  { code: 'OTEL2500', kind: 'amount', value: 2500, minTotal: 10000, type: 'hotel' },
  { code: 'ARAC40', kind: 'percent', value: 40, minTotal: 0, maxDiscount: 2000, type: 'car' },
  { code: 'UCUS500', kind: 'amount', value: 500, minTotal: 5000, type: 'flight' },
  { code: 'OTOBUS60', kind: 'amount', value: 60, minTotal: 1200, type: 'bus' },
  { code: 'KLON100', kind: 'amount', value: 100, minTotal: 1000, type: 'all' }
]

// --- Bannerlar ---
const banners: Banner[] = [
  { id: 'b-1', placement: 'home-hero', title: 'Kışın Güneşe Kaç', text: 'Antalya ve Dalaman uçuşlarında uygun fiyatlar.', ctaLabel: 'Uçuşları Gör', ctaTo: '/kategori/yurt-ici-ucuslar', photo: 22921961, color: '#0c0a7d' },
  { id: 'b-2', placement: 'home-hero', title: 'Kapadokya\'da Mağara Otelleri', text: 'Balon manzaralı butik otellerde konakla.', ctaLabel: 'Otellere Bak', ctaTo: '/kategori/butik-oteller', photo: 13344615, color: '#a0522d' },
  { id: 'b-3', placement: 'home-hero', title: 'Adalara Feribotla Geç', text: 'Çeşme ile Sakız Adası arasında yolculuk.', ctaLabel: 'Seferleri Gör', ctaTo: '/kategori/yunan-adalari', photo: 1010657, color: '#005f73' },
  { id: 'b-4', placement: 'home-hero', title: 'Termal Otellerde Hafta Sonu', text: 'Kış boyunca kaplıca otellerinde özel fiyatlar.', ctaLabel: 'Kampanyayı İncele', ctaTo: '/kampanyalar/termal-hafta-sonu', photo: 32473828, color: '#2a9d8f' },
  { id: 'b-5', placement: 'home-strip', title: 'Yurt Dışı Uçuşlarında 500 TL İndirim', text: 'UCUS500 koduyla yurt dışı gidiş-dönüş biletlerinde indirim (demo).', ctaLabel: 'Kampanyayı İncele', ctaTo: '/kampanyalar/yurt-disi-ucus-500', photo: 36052981, color: '#5b3cc4' },
  { id: 'b-6', placement: 'listing', title: 'Araç Kiralamada %40 İndirim', text: 'ARAC40 kodunu ödeme adımında kullan.', ctaLabel: 'Detaylar', ctaTo: '/kampanyalar/arac-kiralamada-yuzde-40', photo: 17612417, color: '#ef476f' }
]

// --- Şehirler ---
const cityList: Array<[string, string]> = [
  ['İstanbul', 'Tarihi yarımada, Boğaz ve iki kıtaya yayılan semtler.'],
  ['Antalya', 'Uzun plajlar, antik kentler ve her şey dahil oteller.'],
  ['Kapadokya', 'Peri bacaları, mağara oteller ve sabah balon turları.'],
  ['Bodrum', 'Koyları, marinası ve beyaz evleriyle Ege\'nin ünlü tatil yeri.'],
  ['Fethiye', 'Ölüdeniz, yamaç paraşütü ve Likya Yolu.'],
  ['Marmaris', 'Çam ormanlarıyla çevrili koylar ve tekne turları.'],
  ['Pamukkale', 'Beyaz travertenler ve termal kaynaklar.'],
  ['İzmir', 'Kordon, Kemeraltı ve yakın sahil kasabaları.'],
  ['Ankara', 'Müzeleri, Anıtkabir ve canlı şehir hayatı.'],
  ['Trabzon', 'Yaylalar, Uzungöl ve Sümela yolu.'],
  ['Mardin', 'Taş evler, dar sokaklar ve Mezopotamya manzarası.']
]
const cities: City[] = cityList.map(([name, description]) => ({
  slug: slugify(name),
  name,
  photo: cityPhotos(name)[0] ?? 0,
  description,
  productCount: products.filter((p) => p.city === name).length
}))

const categories: Category[] = categorySeeds.map((c) => ({ ...c, productCount: products.filter((p) => p.categorySlugs.includes(c.slug)).length }))
const brands: Brand[] = brandSeeds.map((b) => ({ ...b, productCount: products.filter((p) => p.brandSlug === b.slug).length }))

mkdirSync(outDir, { recursive: true })
const write = (name: string, data: unknown): void => writeFileSync(join(outDir, `${name}.json`), `${JSON.stringify(data, null, 2)}\n`)
write('products', products)
write('categories', categories)
write('brands', brands)
write('campaigns', campaigns)
write('coupons', coupons)
write('banners', banners)
write('reviews', reviews)
write('cities', cities)
console.log(`ürün: ${products.length}, kategori: ${categories.length}, marka: ${brands.length}, kampanya: ${campaigns.length}, yorum: ${reviews.length}, şehir: ${cities.length}`)
