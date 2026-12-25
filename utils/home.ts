// Ana sayfa ve ürün sekmesi sayfaları (/ucak-bileti, /otel ...) aynı /api/home içeriğini gösterir.
// İçerik listelerinin hepsi boşsa sayfa bölümleri yerine boş durum ekranı gösterilir.
import type { HomeContent } from '~/types'

export function hasHomeContent(d: HomeContent | null | undefined): boolean {
  if (!d) return false
  return [d.campaigns, d.lastMinute, d.popularRoutes, d.cities, d.blogPosts, d.deals].some((list) => list.length > 0)
}
