// Metin yardımcıları (saf fonksiyonlar). Hem Nuxt hem Express sunucusu kullanır.

const trMap: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', i̇: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }

/** Türkçe karakterleri sadeleştirip küçük harfe çevirir: "İstanbul" -> "istanbul" */
export function normalizeTr(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR')
    .replace(/[çğıöşüâîû]|i̇/g, (ch) => trMap[ch] ?? ch)
    // Türkçe dışı aksanlar da sadeleşsin: "Swissôtel" -> "swissotel"
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

/** Adres dostu kısa ad: "Ölüdeniz Lagün Otel" -> "oludeniz-lagun-otel" */
export function slugify(text: string): string {
  return normalizeTr(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
