// Örnek hesap kayıtları store'u: kayıtlı test kartları, fiyat alarmları, puan hareketleri ve doğrulama durumu.
// Arka uçta karşılığı yoktur; Firebase modunda da yalnızca bu tarayıcının localStorage'ında, üyeye özel anahtarla durur.
import { defineStore } from 'pinia'
import type { CardBrand, DemoAccountData, PointMove, PriceAlarm } from '~/types'

const newId = (prefix: string): string => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
const randomDigits = (length: number): string => Array.from({ length }, () => Math.floor(Math.random() * 10)).join('')
const empty = (): DemoAccountData => ({ cards: [], alarms: [], moves: [], emailVerified: false, verifiedPhone: '' })

/** Üyenin ilk açılışında gelen örnek kayıtlar */
function samples(points: number): DemoAccountData {
  const now = '2026-12-01T09:00:00.000Z'
  return {
    cards: [
      { id: 'card-1', name: 'Seyahat kartım', brand: 'Visa', last4: '4242', expiry: '08/29', isDefault: true },
      { id: 'card-2', name: 'Yedek kart', brand: 'Troy', last4: '0817', expiry: '03/28', isDefault: false }
    ],
    alarms: [
      { id: 'alarm-1', from: 'İstanbul', to: 'İzmir', targetPrice: 1500, active: true, createdAt: now },
      { id: 'alarm-2', from: 'İstanbul', to: 'Antalya', targetPrice: 2500, active: true, createdAt: now }
    ],
    // Toplamı test hesabının 250 puanıdır; daha az puanı olan üyede örnek hareket gösterilmez
    moves: points < 250 ? [] : [
      { id: 'move-1', date: '2026-12-01T09:00:00.000Z', text: 'Hoş geldin puanı', amount: 100 },
      { id: 'move-2', date: '2026-12-01T09:05:00.000Z', text: 'Uçak bileti rezervasyonu (PNR TK7Q2M)', amount: 190 },
      { id: 'move-3', date: '2026-12-08T14:20:00.000Z', text: 'Arkadaş daveti', amount: 60 },
      { id: 'move-4', date: '2026-12-15T18:45:00.000Z', text: 'Otobüs biletinde puan kullanımı', amount: -100 }
    ],
    emailVerified: true,
    verifiedPhone: ''
  }
}

export const useDemoAccountStore = defineStore('demoAccount', () => {
  const auth = useAuthStore()
  const data = ref<DemoAccountData>(empty())
  const loadedUid = ref('')
  const key = (uid: string): string => `turna-nuxt:account-extras:${uid}`

  function save(): void {
    if (!loadedUid.value) return
    try { localStorage.setItem(key(loadedUid.value), JSON.stringify(data.value)) } catch { /* depolama kapalı: yalnızca bu oturumda kalır */ }
  }

  /** Giriş yapan üyenin kayıtlarını okur; sayfalar onMounted içinde çağırır */
  async function load(): Promise<void> {
    await auth.waitUntilReady()
    const uid = auth.profile?.uid ?? ''
    if (uid === loadedUid.value) return
    loadedUid.value = uid
    data.value = empty()
    if (!uid) return
    const points = auth.profile?.points ?? 0
    try {
      const raw = localStorage.getItem(key(uid))
      data.value = raw ? { ...empty(), ...(JSON.parse(raw) as Partial<DemoAccountData>) } : samples(points)
    } catch {
      data.value = samples(points)
    }
    // Hareketlerin toplamı her zaman bakiyeyi versin (puan başka bir yerde değiştiyse)
    const rest = points - data.value.moves.reduce((sum, m) => sum + m.amount, 0)
    if (rest) addMove(data.value.moves.length ? 'Bakiye güncellemesi' : 'Açılış bakiyesi', rest)
    save()
  }

  const cards = computed(() => data.value.cards)
  const alarms = computed(() => data.value.alarms)
  const moves = computed(() => [...data.value.moves].sort((a, b) => b.date.localeCompare(a.date)))
  const emailVerified = computed(() => data.value.emailVerified)
  const phoneVerified = computed(() => !!auth.profile?.phone && data.value.verifiedPhone === auth.profile.phone)
  const fullyVerified = computed(() => emailVerified.value && phoneVerified.value)

  /** Yalnızca ad ve kart türü alınır; numara ile tarih test amaçlı üretilir */
  function addCard(name: string, brand: CardBrand): void {
    const month = String(1 + Math.floor(Math.random() * 12)).padStart(2, '0')
    data.value.cards.push({ id: newId('card'), name, brand, last4: randomDigits(4), expiry: `${month}/30`, isDefault: !data.value.cards.length })
    save()
  }
  function removeCard(id: string): void {
    const rest = data.value.cards.filter((c) => c.id !== id)
    if (rest[0] && !rest.some((c) => c.isDefault)) rest[0].isDefault = true
    data.value.cards = rest
    save()
  }
  function setDefaultCard(id: string): void {
    data.value.cards.forEach((c) => { c.isDefault = c.id === id })
    save()
  }

  const alarmFor = (from: string, to: string): PriceAlarm | undefined => data.value.alarms.find((a) => a.from === from && a.to === to)
  /** Aynı rotada alarm varsa hedef fiyatı güncellenir */
  function saveAlarm(from: string, to: string, targetPrice: number): void {
    const existing = alarmFor(from, to)
    if (existing) Object.assign(existing, { targetPrice, active: true })
    else data.value.alarms.push({ id: newId('alarm'), from, to, targetPrice, active: true, createdAt: new Date().toISOString() })
    save()
  }
  function toggleAlarm(id: string): void {
    const alarm = data.value.alarms.find((a) => a.id === id)
    if (alarm) alarm.active = !alarm.active
    save()
  }
  function removeAlarm(id: string): void {
    data.value.alarms = data.value.alarms.filter((a) => a.id !== id)
    save()
  }

  function addMove(text: string, amount: number): void {
    const move: PointMove = { id: newId('move'), date: new Date().toISOString(), text, amount }
    data.value.moves.push(move)
    save()
  }

  function markVerified(channel: 'email' | 'phone', phone = ''): void {
    if (channel === 'email') data.value.emailVerified = true
    else data.value.verifiedPhone = phone
    save()
  }

  return { cards, alarms, moves, emailVerified, phoneVerified, fullyVerified, load, addCard, removeCard, setDefaultCard, alarmFor, saveAlarm, toggleAlarm, removeAlarm, addMove, markVerified }
})
