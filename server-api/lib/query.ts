// Sorgu parametrelerini (req.query) doğrulayıp tipli ProductQuery nesnesine çevirir.
// Geçersiz değerlerde 400 BAD_REQUEST hatası fırlatır.
import type { ProductType } from '../../types/catalog'
import type { ProductQuery, SortOption } from '../../types/api'
import { badRequest } from './errors'

type RawQuery = Record<string, unknown>

const productTypes: ProductType[] = ['flight', 'hotel', 'bus', 'car', 'ferry']
const sortOptions: SortOption[] = ['recommended', 'price-asc', 'price-desc', 'rating', 'newest']

function str(raw: RawQuery, key: string): string | undefined {
  const v = raw[key]
  if (typeof v === 'string' && v.trim() !== '') return v.trim()
  return undefined
}

/** "a,b" ya da ?brand=a&brand=b -> ['a', 'b'] */
function list(raw: RawQuery, key: string): string[] | undefined {
  const v = raw[key]
  const parts = (Array.isArray(v) ? v : [v]).filter((x): x is string => typeof x === 'string').flatMap((x) => x.split(','))
  const clean = parts.map((x) => x.trim()).filter(Boolean)
  return clean.length ? clean : undefined
}

function num(raw: RawQuery, key: string, errors: string[], opts: { min?: number; max?: number; integer?: boolean } = {}): number | undefined {
  const s = str(raw, key)
  if (s === undefined) return undefined
  const n = Number(s)
  if (!Number.isFinite(n) || (opts.integer && !Number.isInteger(n)) || (opts.min !== undefined && n < opts.min) || (opts.max !== undefined && n > opts.max)) {
    errors.push(`"${key}" geçersiz: ${s}`)
    return undefined
  }
  return n
}

export function parseProductQuery(raw: RawQuery): ProductQuery {
  const errors: string[] = []
  const type = str(raw, 'type')
  if (type && !productTypes.includes(type as ProductType)) errors.push(`"type" şunlardan biri olmalı: ${productTypes.join(', ')}`)
  const sort = str(raw, 'sort')
  if (sort && !sortOptions.includes(sort as SortOption)) errors.push(`"sort" şunlardan biri olmalı: ${sortOptions.join(', ')}`)
  const query: ProductQuery = {
    type: type as ProductType | undefined,
    category: str(raw, 'category'),
    brand: list(raw, 'brand'),
    city: list(raw, 'city'),
    q: str(raw, 'q'),
    tag: str(raw, 'tag'),
    minPrice: num(raw, 'minPrice', errors, { min: 0 }),
    maxPrice: num(raw, 'maxPrice', errors, { min: 0 }),
    minRating: num(raw, 'minRating', errors, { min: 0, max: 5 }),
    sort: (sort as SortOption | undefined) ?? 'recommended',
    page: num(raw, 'page', errors, { min: 1, integer: true }) ?? 1,
    limit: num(raw, 'limit', errors, { min: 1, max: 60, integer: true }) ?? 12
  }
  if (query.minPrice !== undefined && query.maxPrice !== undefined && query.minPrice > query.maxPrice) errors.push('"minPrice", "maxPrice" değerinden büyük olamaz')
  if (errors.length) throw badRequest('Geçersiz sorgu parametresi', errors)
  return query
}

export function parsePaging(raw: RawQuery, defaultLimit = 10): { page: number; limit: number } {
  const errors: string[] = []
  const page = num(raw, 'page', errors, { min: 1, integer: true }) ?? 1
  const limit = num(raw, 'limit', errors, { min: 1, max: 50, integer: true }) ?? defaultLimit
  if (errors.length) throw badRequest('Geçersiz sayfalama parametresi', errors)
  return { page, limit }
}
