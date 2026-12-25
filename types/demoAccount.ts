// Hesabım sayfalarının tarayıcıda saklanan örnek kayıtları (stores/demoAccount.ts).
export type CardBrand = 'Visa' | 'Mastercard' | 'Troy'

/** Maskeli test kartı. Gerçek kart numarası hiçbir alanda tutulmaz; son dört hane rastgele üretilir. */
export interface SavedCard {
  id: string
  name: string
  brand: CardBrand
  last4: string
  expiry: string
  isDefault: boolean
}

export interface PriceAlarm {
  id: string
  from: string
  to: string
  targetPrice: number
  active: boolean
  createdAt: string
}

/** Kazanılan puan artı, kullanılan puan eksi değerlidir */
export interface PointMove {
  id: string
  date: string
  text: string
  amount: number
}

export interface DemoAccountData {
  cards: SavedCard[]
  alarms: PriceAlarm[]
  moves: PointMove[]
  emailVerified: boolean
  /** Doğrulanan telefon (05XXXXXXXXX); numara değişince doğrulama düşer */
  verifiedPhone: string
}
