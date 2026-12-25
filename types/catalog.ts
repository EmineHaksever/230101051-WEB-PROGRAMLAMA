// Katalog tipleri: Express API ile Nuxt ön yüzü aynı tipleri kullanır (uçtan uca tip güvenliği).

/** Ürün türleri: Turna'daki beş ana ürün */
export type ProductType = 'flight' | 'hotel' | 'bus' | 'car' | 'ferry'

/** Ürün seçeneği (varyant): uçuşta tarife paketi, otelde oda tipi, otobüste koltuk tipi, araçta güvence paketi */
export interface ProductVariant {
  id: string
  name: string
  description: string
  price: number
  features: string[]
}

/** Ürün = satın alınabilen tek bir seyahat teklifi (uçuş seferi, otel, otobüs seferi, araç, feribot seferi) */
export interface Product {
  id: string
  slug: string
  type: ProductType
  title: string
  subtitle: string
  brandSlug: string
  categorySlugs: string[]
  city: string
  from?: string
  to?: string
  /** YYYY-MM-DD; otel ve araç için boş */
  date?: string
  time?: string
  arrivalTime?: string
  duration?: string
  /** En ucuz seçeneğin fiyatı (TL) */
  price: number
  oldPrice?: number
  /** Fiyat birimi: kişi, gece, gün */
  unit: string
  rating: number
  reviewCount: number
  /** Pexels fotoğraf kimlikleri */
  photos: number[]
  variants: ProductVariant[]
  features: string[]
  description: string
  stock: number
  popularity: number
  tags: string[]
  createdAt: string
}

export interface Category {
  slug: string
  name: string
  type: ProductType
  parentSlug?: string
  icon: string
  description: string
  photo: number
  productCount: number
}

export interface Brand {
  slug: string
  name: string
  type: ProductType
  /** Logo yerine kullanılan kısa kod (ör. TK) */
  code: string
  color: string
  description: string
  rating: number
  productCount: number
}

export interface Campaign {
  image?: string
  slug: string
  title: string
  summary: string
  description: string[]
  type: ProductType | 'all'
  code?: string
  discountText: string
  color: string
  photo: number
  validUntil: string
  terms: string[]
  categorySlug?: string
}

export type BannerPlacement = 'home-hero' | 'home-strip' | 'listing'

export interface Banner {
  id: string
  placement: BannerPlacement
  title: string
  text: string
  ctaLabel: string
  ctaTo: string
  photo: number
  color: string
}

export interface Review {
  id: string
  productId: string
  userId?: string
  author: string
  rating: number
  title: string
  text: string
  createdAt: string
  source: 'api' | 'user'
  /** Kullanıcı yorumlarında ürün adı (Yorumlarım sayfası için) */
  productTitle?: string
}

export interface City {
  slug: string
  name: string
  photo: number
  description: string
  productCount: number
}

export type SuggestionKind = 'product' | 'category' | 'brand' | 'city'

export interface SearchSuggestion {
  kind: SuggestionKind
  label: string
  sublabel?: string
  to: string
}

export interface PopularRoute {
  /** Listede görünen metin, ör. "İstanbul - Antalya Uçak Bileti" */
  label: string
  from: string
  to: string
  type: ProductType
  price: number
  productId: string
}

/** Blog yazısı (GET /api/blog, /api/blog/:slug) */
export interface BlogPost {
  slug: string
  title: string
  tag: string
  minutes: number
  /** ISO tarih */
  date: string
  author: string
  excerpt: string
  photo: number
  body: string[]
}

/** Ana sayfadaki API'den gelen bölümler */
export interface HomeContent {
  banners: Banner[]
  deals: Product[]
  lastMinute: Product[]
  popularRoutes: PopularRoute[]
  cities: City[]
  campaigns: Campaign[]
  blogPosts: BlogPost[]
}

/** İndirim kodu kuralı (GET /api/coupons/:code) */
export interface Coupon {
  code: string
  kind: 'amount' | 'percent'
  value: number
  minTotal: number
  maxDiscount?: number
  type: ProductType | 'all'
}
