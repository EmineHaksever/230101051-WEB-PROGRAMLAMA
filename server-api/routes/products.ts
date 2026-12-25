// Ürün uçları: liste (filtre/sıralama/sayfalama), detay, benzer ürünler ve ürün yorumları.
import { Router } from 'express'
import type { Product, Review } from '../../types/catalog'
import type { Paginated } from '../../types/api'
import { db, findProduct } from '../lib/db'
import { notFound } from '../lib/errors'
import { paginate, queryProducts } from '../lib/products'
import { parsePaging, parseProductQuery } from '../lib/query'
import { ok } from '../lib/respond'

export const productsRouter = Router()

// GET /api/products?type=&category=&brand=&city=&minPrice=&maxPrice=&minRating=&tag=&sort=&page=&limit=
productsRouter.get('/products', (req, res) => {
  const result: Paginated<Product> = queryProducts(parseProductQuery(req.query))
  ok(res, result)
})

// GET /api/products/:id  (id ya da slug)
productsRouter.get('/products/:id', (req, res) => {
  const product = findProduct(req.params.id)
  if (!product) throw notFound(`Ürün bulunamadı: ${req.params.id}`)
  ok(res, product)
})

// GET /api/products/:id/similar  -> aynı türden, aynı şehir/kategoriye yakın 8 ürün
productsRouter.get('/products/:id/similar', (req, res) => {
  const product = findProduct(req.params.id)
  if (!product) throw notFound(`Ürün bulunamadı: ${req.params.id}`)
  const score = (p: Product): number =>
    (p.city === product.city ? 3 : 0) + p.categorySlugs.filter((c) => product.categorySlugs.includes(c)).length + (p.brandSlug === product.brandSlug ? 1 : 0)
  const similar = db.products
    .filter((p) => p.type === product.type && p.id !== product.id)
    .sort((a, b) => score(b) - score(a) || b.popularity - a.popularity)
    .slice(0, 8)
  ok(res, similar)
})

// GET /api/products/:id/reviews?page=&limit=&sort=newest|rating
productsRouter.get('/products/:id/reviews', (req, res) => {
  const product = findProduct(req.params.id)
  if (!product) throw notFound(`Ürün bulunamadı: ${req.params.id}`)
  const { page, limit } = parsePaging(req.query, 5)
  const list = db.reviews.filter((r) => r.productId === product.id)
  const sorted = req.query.sort === 'rating' ? [...list].sort((a, b) => b.rating - a.rating) : [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const result: Paginated<Review> = paginate(sorted, page, limit)
  ok(res, result)
})
