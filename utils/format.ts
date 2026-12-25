// Biçimlendirme yardımcıları. Sunucu ve tarayıcı aynı çıktıyı versin diye saat dilimi sabittir (hidrasyon güvenliği).
import type { Order, ProductType } from '~/types'
import type { IconName } from './icons'

const priceFormatter = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })

/** 1234.5 -> "1.234,5 TL" */
export function formatPrice(value: number): string {
  return `${priceFormatter.format(value)} TL`
}

const longDate = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' })
const shortDate = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', weekday: 'short', timeZone: 'Europe/Istanbul' })
const dateTime = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' })

/** "2027-01-15" ya da ISO tarih -> "15 Ocak 2027" */
export function formatDate(value: string): string {
  if (!value) return ''
  const d = new Date(value.length === 10 ? `${value}T12:00:00+03:00` : value)
  return Number.isNaN(d.getTime()) ? value : longDate.format(d)
}

/** "2027-01-15" -> "15 Oca Cum" */
export function formatShortDate(value: string): string {
  if (!value) return ''
  const d = new Date(`${value}T12:00:00+03:00`)
  return Number.isNaN(d.getTime()) ? value : shortDate.format(d)
}

export function formatDateTime(value: string): string {
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? value : dateTime.format(d)
}

export const productTypeLabels: Record<ProductType, string> = {
  flight: 'Uçak',
  hotel: 'Otel',
  bus: 'Otobüs',
  car: 'Araç',
  ferry: 'Feribot'
}

export const productTypeIcons: Record<ProductType, IconName> = {
  flight: 'plane',
  hotel: 'bed',
  bus: 'bus',
  car: 'car',
  ferry: 'ship'
}

/** Ana kategori adresleri (Turna'daki ürün sekmeleri) */
export const productTypeCategory: Record<ProductType, string> = {
  flight: 'ucak-bileti',
  hotel: 'otel',
  bus: 'otobus-bileti',
  car: 'arac-kiralama',
  ferry: 'feribot-bileti'
}


/** Sipariş durumunun ekrandaki adı */
export function orderStatusLabel(status: Order['status']): string {
  return status === 'confirmed' ? 'Onaylandı' : 'İptal edildi'
}
