// Pazarlama uçları: kampanyalar, bannerlar, indirim kodları ve ana sayfa içeriği.
import { Router } from 'express'
import type { Campaign, HomeContent, PopularRoute, Product, ProductType } from '../../types/catalog'
import { db } from '../lib/db'
import { badRequest, notFound } from '../lib/errors'
import { ok } from '../lib/respond'

export const marketingRouter = Router()

// GET /api/campaigns?type=hotel
marketingRouter.get('/campaigns', (req, res) => {
  const type = typeof req.query.type === 'string' ? req.query.type : undefined
  const list: Campaign[] = type ? db.campaigns.filter((c) => c.type === type || c.type === 'all') : db.campaigns
  ok(res, list)
})

// GET /api/campaigns/:slug
marketingRouter.get('/campaigns/:slug', (req, res) => {
  const campaign = db.campaigns.find((c) => c.slug === req.params.slug)
  if (!campaign) throw notFound(`Kampanya bulunamadı: ${req.params.slug}`)
  ok(res, campaign)
})

// GET /api/banners?placement=home-hero
marketingRouter.get('/banners', (req, res) => {
  const placement = typeof req.query.placement === 'string' ? req.query.placement : undefined
  ok(res, placement ? db.banners.filter((b) => b.placement === placement) : db.banners)
})

// GET /api/coupons/:code -> indirim kodu kuralı (sepette doğrulama için)
marketingRouter.get('/coupons/:code', (req, res) => {
  const code = req.params.code.trim().toLocaleUpperCase('tr-TR')
  if (code.length < 3) throw badRequest('İndirim kodu en az 3 karakter olmalı')
  const coupon = db.coupons.find((c) => c.code === code)
  if (!coupon) throw notFound('Bu indirim kodu geçerli değil')
  ok(res, coupon)
})

// GET /api/blog -> blog yazıları (gövde metni olmadan, yeniden eskiye)
marketingRouter.get('/blog', (_req, res) => {
  const list = [...db.blog].sort((a, b) => b.date.localeCompare(a.date)).map(({ body: _body, ...post }) => post)
  ok(res, list)
})

// GET /api/blog/:slug -> tek blog yazısı
marketingRouter.get('/blog/:slug', (req, res) => {
  const post = db.blog.find((b) => b.slug === req.params.slug)
  if (!post) throw notFound(`Blog yazısı bulunamadı: ${req.params.slug}`)
  ok(res, post)
})

const typeSuffix: Record<ProductType, string> = { flight: 'Uçak Bileti', hotel: '', bus: 'Otobüs Bileti', car: 'Araç Kiralama', ferry: 'Feribot Bileti' }
/** "İstanbul (IST)" -> "İstanbul" */
const cityOnly = (s: string): string => s.replace(/\s*\(.*\)\s*$/, '')

function routeOf(p: Product): PopularRoute {
  const from = cityOnly(p.from ?? p.city)
  const to = cityOnly(p.to ?? p.city)
  let label: string
  if (p.type === 'hotel') label = `${p.title}, ${p.city}`
  else if (p.type === 'car') label = `${p.city} ${typeSuffix.car}`
  else label = `${from} - ${to} ${typeSuffix[p.type]}`
  return { label, from, to, type: p.type, price: p.price, productId: p.id }
}

// GET /api/home -> ana sayfanın API'den gelen bölümleri tek istekte
marketingRouter.get('/home', (_req, res) => {
  const byPopularity = [...db.products].sort((a, b) => b.popularity - a.popularity)
  const types: ProductType[] = ['flight', 'hotel', 'bus', 'car', 'ferry']
  const deals: Product[] = byPopularity.filter((p) => p.oldPrice).slice(0, 8)
  // Son dakika: her türden en yakın tarihli 6 ürün (sekmelerde ayrı ayrı gösterilir)
  const lastMinute: Product[] = types.flatMap((t) =>
    db.products.filter((p) => p.type === t).sort((a, b) => (a.date ?? '').localeCompare(b.date ?? '') || a.price - b.price).slice(0, 6)
  )
  // Popüler rotalar: turna.com gibi her türden en popüler 14 ürün, araçta şehir başına bir tane
  const popularRoutes: PopularRoute[] = types.flatMap((t) => {
    const seen = new Set<string>()
    return byPopularity
      .filter((p) => p.type === t)
      .map(routeOf)
      .filter((r) => (seen.has(r.label) ? false : (seen.add(r.label), true)))
      .slice(0, 14)
  })
  const content: HomeContent = {
    banners: db.banners.filter((b) => b.placement === 'home-hero'),
    deals,
    lastMinute,
    popularRoutes,
    cities: db.cities,
    campaigns: db.campaigns,
    blogPosts: [...db.blog].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)
  }
  ok(res, content)
})
