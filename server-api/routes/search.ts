// Arama uçları: arama sonuçları (filtreli, sayfalı) ve arama kutusu önerileri.
import { Router } from 'express'
import type { SearchSuggestion } from '../../types/catalog'
import { normalizeTr } from '../../utils/text'
import { db } from '../lib/db'
import { badRequest } from '../lib/errors'
import { matchesText, queryProducts } from '../lib/products'
import { parseProductQuery } from '../lib/query'
import { ok } from '../lib/respond'

export const searchRouter = Router()

// GET /api/search?q=antalya&sort=&page=&brand=...
searchRouter.get('/search', (req, res) => {
  const query = parseProductQuery(req.query)
  if (!query.q || query.q.length < 2) throw badRequest('Arama için en az 2 karakter girin', ['"q" parametresi zorunludur'])
  ok(res, queryProducts(query))
})

// GET /api/suggestions?q=ant -> en fazla 8 öneri (şehir, kategori, marka, ürün)
searchRouter.get('/suggestions', (req, res) => {
  const q = typeof req.query.q === 'string' ? normalizeTr(req.query.q) : ''
  if (q.length < 2) {
    ok(res, [] as SearchSuggestion[])
    return
  }
  const has = (text: string): boolean => normalizeTr(text).includes(q)
  const suggestions: SearchSuggestion[] = [
    ...db.cities.filter((c) => has(c.name)).map((c): SearchSuggestion => ({ kind: 'city', label: c.name, sublabel: `${c.productCount} ürün`, to: `/arama?q=${encodeURIComponent(c.name)}` })),
    ...db.categories.filter((c) => has(c.name)).map((c): SearchSuggestion => ({ kind: 'category', label: c.name, sublabel: 'Kategori', to: `/kategori/${c.slug}` })),
    ...db.brands.filter((b) => has(b.name)).map((b): SearchSuggestion => ({ kind: 'brand', label: b.name, sublabel: 'Marka', to: `/marka/${b.slug}` })),
    ...db.products.filter((p) => matchesText(p, q)).slice(0, 5).map((p): SearchSuggestion => ({ kind: 'product', label: p.title, sublabel: p.subtitle, to: `/urun/${p.id}` }))
  ]
  ok(res, suggestions.slice(0, 8))
})
