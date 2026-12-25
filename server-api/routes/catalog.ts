// Katalog uçları: kategoriler, markalar ve şehirler.
import { Router } from 'express'
import type { Brand, Category, ProductType } from '../../types/catalog'
import { db } from '../lib/db'
import { notFound } from '../lib/errors'
import { ok } from '../lib/respond'

export const catalogRouter = Router()

// GET /api/categories?type=hotel&parent=otel
catalogRouter.get('/categories', (req, res) => {
  let list: Category[] = db.categories
  if (typeof req.query.type === 'string') list = list.filter((c) => c.type === req.query.type)
  if (typeof req.query.parent === 'string') list = list.filter((c) => (req.query.parent === 'root' ? !c.parentSlug : c.parentSlug === req.query.parent))
  ok(res, list)
})

// GET /api/categories/:slug -> kategori + üst kategori + alt kategoriler
catalogRouter.get('/categories/:slug', (req, res) => {
  const category = db.categories.find((c) => c.slug === req.params.slug)
  if (!category) throw notFound(`Kategori bulunamadı: ${req.params.slug}`)
  const parent = category.parentSlug ? db.categories.find((c) => c.slug === category.parentSlug) ?? null : null
  const rootSlug = category.parentSlug ?? category.slug
  const children = db.categories.filter((c) => c.parentSlug === rootSlug)
  ok(res, { category, parent, children })
})

// GET /api/brands?type=flight
catalogRouter.get('/brands', (req, res) => {
  const type = typeof req.query.type === 'string' ? (req.query.type as ProductType) : undefined
  const list: Brand[] = type ? db.brands.filter((b) => b.type === type) : db.brands
  ok(res, list)
})

// GET /api/brands/:slug
catalogRouter.get('/brands/:slug', (req, res) => {
  const brand = db.brands.find((b) => b.slug === req.params.slug)
  if (!brand) throw notFound(`Marka bulunamadı: ${req.params.slug}`)
  ok(res, brand)
})

// GET /api/cities
catalogRouter.get('/cities', (_req, res) => {
  ok(res, db.cities)
})
