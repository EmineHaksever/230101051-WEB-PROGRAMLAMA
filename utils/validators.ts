// Form doğrulama kuralları. Her kural geçerliyse true, değilse Türkçe hata mesajı döner.
import type { FieldValue, ValidationRule } from '~/types'

const text = (v: FieldValue): string => (typeof v === 'string' ? v.trim() : String(v))

/** TC Kimlik No algoritması (11 hane, ilk hane 0 değil, 10. ve 11. hane kontrol basamakları) */
export function isValidTcNo(value: string): boolean {
  if (!/^[1-9]\d{10}$/.test(value)) return false
  const d = value.split('').map(Number)
  const odd = (d[0] ?? 0) + (d[2] ?? 0) + (d[4] ?? 0) + (d[6] ?? 0) + (d[8] ?? 0)
  const even = (d[1] ?? 0) + (d[3] ?? 0) + (d[5] ?? 0) + (d[7] ?? 0)
  const tenth = (((odd * 7 - even) % 10) + 10) % 10
  const eleventh = d.slice(0, 10).reduce((a, b) => a + b, 0) % 10
  return tenth === d[9] && eleventh === d[10]
}

export const validators = {
  required: (message = 'Bu alan zorunludur.'): ValidationRule => (v) => (typeof v === 'boolean' ? v || message : text(v) !== '' || message),
  email: (message = 'Geçerli bir e-posta adresi girin.'): ValidationRule => (v) => text(v) === '' || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text(v)) || message,
  minLength: (n: number, message?: string): ValidationRule => (v) => text(v) === '' || text(v).length >= n || (message ?? `En az ${n} karakter olmalı.`),
  maxLength: (n: number, message?: string): ValidationRule => (v) => text(v).length <= n || (message ?? `En fazla ${n} karakter olabilir.`),
  phone: (message = 'Telefon 05XX XXX XX XX biçiminde olmalı.'): ValidationRule => (v) => text(v) === '' || /^05\d{9}$/.test(text(v).replace(/\s/g, '')) || message,
  name: (message = 'Yalnızca harf kullanın.'): ValidationRule => (v) => text(v) === '' || /^[a-zA-ZçğıöşüÇĞİÖŞÜâîû\s'.-]+$/.test(text(v)) || message,
  tcNo: (message = 'Geçerli bir TC Kimlik No girin.'): ValidationRule => (v) => text(v) === '' || isValidTcNo(text(v)) || message,
  postalCode: (message = 'Posta kodu 5 haneli olmalı.'): ValidationRule => (v) => text(v) === '' || /^\d{5}$/.test(text(v)) || message,
  password: (message = 'Şifre en az 8 karakter olmalı, harf ve rakam içermeli.'): ValidationRule => (v) => text(v) === '' || (/[a-zA-Z]/.test(text(v)) && /\d/.test(text(v)) && text(v).length >= 8) || message,
  sameAs: (other: () => FieldValue, message = 'Değerler eşleşmiyor.'): ValidationRule => (v) => text(v) === text(other()) || message,
  pastDate: (message = 'Geçmiş bir tarih girin.'): ValidationRule => (v) => text(v) === '' || text(v) < new Date().toISOString().slice(0, 10) || message,
  checked: (message = 'Devam etmek için onaylayın.'): ValidationRule => (v) => v === true || message
}
