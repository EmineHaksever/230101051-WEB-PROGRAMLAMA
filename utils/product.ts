// Ürün metinlerinden bilgi okuma: firma adı, havalimanı kodu, şehir ve süre. Kartlar ve filtreler ortak kullanır.
import type { ProductType } from '~/types'

/** "SunExpress · Direkt uçuş" → "SunExpress" */
export function companyName(product: { subtitle: string }): string {
  return product.subtitle.split('·')[0]?.trim() ?? ''
}
/** "İstanbul (IST)" → "IST"; kod yoksa boş metin */
export function airportCode(place?: string): string {
  return place?.match(/\(([A-Z]{3})\)/)?.[1] ?? ''
}
/** "İstanbul (IST)" → "İstanbul" */
export function cityName(place?: string): string {
  return (place ?? '').replace(/\s*\(.*\)\s*$/, '')
}
/** "1s 05dk" → "1sa 05dk" */
export function formatDuration(duration?: string): string {
  return (duration ?? '').replace(/(\d+)\s*s\b/, '$1sa')
}
/** Kalkış ve varışı olan ürünler */
export function isTripType(type: ProductType): boolean {
  return type === 'flight' || type === 'bus' || type === 'ferry'
}
