// Veri katmanı: server-api/data/*.json dosyalarını sunucu açılırken bir kez okur ve tipli olarak verir.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Banner, BlogPost, Brand, Campaign, Category, City, Coupon, Product, Review } from '../../types/catalog'

const dataDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'data')

function load<T>(name: string): T[] {
  const raw: unknown = JSON.parse(readFileSync(join(dataDir, `${name}.json`), 'utf-8'))
  if (!Array.isArray(raw)) throw new Error(`${name}.json bir dizi olmalı`)
  return raw as T[]
}

export const db = {
  products: load<Product>('products'),
  categories: load<Category>('categories'),
  brands: load<Brand>('brands'),
  campaigns: load<Campaign>('campaigns'),
  coupons: load<Coupon>('coupons'),
  banners: load<Banner>('banners'),
  reviews: load<Review>('reviews'),
  cities: load<City>('cities'),
  blog: load<BlogPost>('blog')
}

export function findProduct(idOrSlug: string): Product | undefined {
  return db.products.find((p) => p.id === idOrSlug || p.slug === idOrSlug)
}
