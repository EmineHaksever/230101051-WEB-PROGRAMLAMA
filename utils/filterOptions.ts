// Sol filtre sütunundaki seçeneklerin ortak biçimi ve sayaçlı seçenek listesi üretimi.
export interface FilterOption { value: string; label: string; count?: number }

/** Listedeki her farklı değeri, kaç kez geçtiğiyle birlikte Türkçe sıralı verir */
export function countOptions(values: string[]): FilterOption[] {
  const counts = new Map<string, number>()
  for (const value of values) if (value) counts.set(value, (counts.get(value) ?? 0) + 1)
  return [...counts].map(([value, count]) => ({ value, label: value, count })).sort((a, b) => a.label.localeCompare(b.label, 'tr-TR'))
}
