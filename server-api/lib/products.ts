// Ürün filtreleme, sıralama, sayfalama ve filtre sayıları (facets).
import type { Product, ProductType } from '../../types/catalog'
import type { FacetCount, Paginated, PaginationMeta, ProductFacets, ProductQuery } from '../../types/api'
import { normalizeTr } from '../../utils/text'
import { db } from './db'

const typeLabels: Record<ProductType, string> = { flight: 'Uçak', hotel: 'Otel', bus: 'Otobüs', car: 'Araç', ferry: 'Feribot' }

/** Bir ürünün aranabilir metni */
function haystack(p: Product): string {
  const brand = db.brands.find((b) => b.slug === p.brandSlug)?.name ?? ''
  return normalizeTr([p.title, p.subtitle, p.city, p.from ?? '', p.to ?? '', brand, ...p.features].join(' '))
}

export function matchesText(p: Product, q: string): boolean {
  const text = haystack(p)
  return normalizeTr(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => text.includes(word))
}

/** Kategori filtresi: alt kategorileri de kapsar */
function inCategory(p: Product, slug: string): boolean {
  return p.categorySlugs.includes(slug)
}

export function paginate<T>(items: T[], page: number, limit: number): { items: T[]; pagination: PaginationMeta } {
  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const start = (page - 1) * limit
  return { items: items.slice(start, start + limit), pagination: { page, limit, total, totalPages } }
}

function count(values: string[], label: (v: string) => string): FacetCount[] {
  const map = new Map<string, number>()
  values.forEach((v) => map.set(v, (map.get(v) ?? 0) + 1))
  return [...map.entries()].map(([value, c]) => ({ value, label: label(value), count: c })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'tr'))
}

/** Filtre panelindeki seçenekler: marka/şehir filtreleri uygulanmadan önceki kümeye göre sayılır */
function facets(base: Product[]): ProductFacets {
  const prices = base.map((p) => p.price)
  return {
    types: count(base.map((p) => p.type), (v) => typeLabels[v as ProductType] ?? v),
    brands: count(base.map((p) => p.brandSlug), (v) => db.brands.find((b) => b.slug === v)?.name ?? v),
    cities: count(base.map((p) => p.city), (v) => v),
    priceMin: prices.length ? Math.min(...prices) : 0,
    priceMax: prices.length ? Math.max(...prices) : 0
  }
}

export function queryProducts(query: ProductQuery): Paginated<Product> {
  // 1) Kapsam filtreleri (tür, kategori, arama metni, etiket)
  let base = db.products
  if (query.type) base = base.filter((p) => p.type === query.type)
  if (query.category) base = base.filter((p) => inCategory(p, query.category ?? ''))
  if (query.q) base = base.filter((p) => matchesText(p, query.q ?? ''))
  if (query.tag) base = base.filter((p) => p.tags.includes(query.tag ?? ''))

  // 2) Kullanıcı filtreleri (marka, şehir, fiyat, puan)
  let result = base
  if (query.brand?.length) result = result.filter((p) => query.brand?.includes(p.brandSlug))
  if (query.city?.length) result = result.filter((p) => query.city?.includes(p.city))
  if (query.minPrice !== undefined) result = result.filter((p) => p.price >= (query.minPrice ?? 0))
  if (query.maxPrice !== undefined) result = result.filter((p) => p.price <= (query.maxPrice ?? Infinity))
  if (query.minRating !== undefined) result = result.filter((p) => p.rating >= (query.minRating ?? 0))

  // 3) Sıralama
  const sorted = [...result]
  switch (query.sort) {
    case 'price-asc': sorted.sort((a, b) => a.price - b.price); break
    case 'price-desc': sorted.sort((a, b) => b.price - a.price); break
    case 'rating': sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount); break
    case 'newest': sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt)); break
    default: sorted.sort((a, b) => b.popularity - a.popularity || a.id.localeCompare(b.id))
  }

  // 4) Sayfalama
  return { ...paginate(sorted, query.page ?? 1, query.limit ?? 12), facets: facets(base) }
}
