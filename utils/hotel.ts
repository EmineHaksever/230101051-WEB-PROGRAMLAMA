import type { Product } from '~/types'
import type { IconName } from './icons'
import { companyName } from './product'

// Katalogdaki örnek fiyat ve puanlardan üretilen demo sınıflandırması.
export function hotelStars({ price, rating }: Product) {
  return Math.max(1, Math.min(5, Math.round(rating * 0.7 + price / 3000)))
}

export function guestLabel(score: number) {
  return score >= 9 ? 'Harika' : score >= 8 ? 'Çok İyi' : score >= 7 ? 'İyi' : score >= 6 ? 'Keyifli' : ''
}

/** "Antalya, Lara · Her Şey Dahil" → "Lara"; ilçe bilgisi yoksa boş metin */
export function hotelDistrict(product: Product): string {
  const parts = companyName(product).split(',').map((part) => part.trim()).filter(Boolean)
  return parts.length >= 2 ? parts[1]! : ''
}

/** Tesis özelliğinin ikonu */
export function featureIcon(text: string, fallback: IconName = 'check'): IconName {
  const lower = text.toLocaleLowerCase('tr-TR')
  if (lower.includes('wi-fi') || lower.includes('wifi')) return 'wifi'
  if (lower.includes('havuz') || lower.includes('termal')) return 'pool'
  if (lower.includes('mavi bayrak')) return 'flag'
  if (lower.includes('şarj')) return 'charger'
  if (lower.includes('plaj') || lower.includes('deniz')) return 'beach'
  if (lower.includes('spa') || lower.includes('hamam')) return 'spa'
  if (lower.includes('otopark') || lower.includes('park')) return 'parking'
  if (lower.includes('restoran') || lower.includes('kahvaltı') || lower.includes('her şey dahil') || lower.includes('yarım pansiyon') || lower.includes('bar')) return 'food'
  if (lower.includes('havalimanı') || lower.includes('servis') || lower.includes('transfer')) return 'car'
  if (lower.includes('çocuk') || lower.includes('aile')) return 'people'
  if (lower.includes('toplantı')) return 'building'
  return fallback
}
