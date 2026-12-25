// Express API duman testi: önce "npm run api" ile sunucuyu başlat, sonra "npm run test:api".
// Her uç için beklenen HTTP kodunu ve yanıt biçimini kontrol eder.
const base = process.env.API_BASE ?? 'http://localhost:3001/api'

const cases = [
  ['health', 200],
  ['products?type=hotel&sort=price-asc&limit=5', 200, (b) => b.data.items.length === 5 && b.data.items[0].price <= b.data.items[1].price],
  ['products?brand=pegasus,ajet&page=1&limit=3', 200, (b) => b.data.items.every((p) => ['pegasus', 'ajet'].includes(p.brandSlug))],
  ['products?category=termal-oteller', 200, (b) => b.data.items.every((p) => p.categorySlugs.includes('termal-oteller'))],
  ['products?minPrice=1000&maxPrice=2000', 200, (b) => b.data.items.every((p) => p.price >= 1000 && p.price <= 2000)],
  ['products?sort=yanlis', 400, (b) => b.error.code === 'BAD_REQUEST'],
  ['products?page=0', 400],
  ['products/p-001', 200, (b) => b.data.id === 'p-001'],
  ['products/yok', 404, (b) => b.error.code === 'NOT_FOUND'],
  ['products/p-001/similar', 200, (b) => Array.isArray(b.data) && b.data.length > 0],
  ['products/p-001/reviews?limit=2', 200, (b) => b.data.items.length <= 2 && b.data.pagination.limit === 2],
  ['categories', 200, (b) => b.data.length >= 10],
  ['categories/otel', 200, (b) => b.data.children.length > 0],
  ['brands', 200, (b) => b.data.length >= 8],
  ['brands/pegasus', 200],
  ['cities', 200],
  ['campaigns?type=hotel', 200],
  ['campaigns/klon-hosgeldin-100', 200],
  ['banners?placement=home-hero', 200],
  ['coupons/KLON100', 200, (b) => b.data.value === 100],
  ['coupons/YOKBOYLE', 404],
  ['home', 200, (b) => b.data.banners.length > 0 && b.data.popularRoutes.some((r) => r.type === 'hotel') && b.data.blogPosts.length === 3],
  ['blog', 200, (b) => b.data.length >= 3 && !('body' in b.data[0])],
  ['blog/kis-tatili-kayak-merkezleri', 200, (b) => b.data.body.length > 0],
  ['blog/yok', 404],
  ['search?q=kapadokya', 200, (b) => b.data.pagination.total > 0],
  ['search?q=a', 400],
  ['suggestions?q=bod', 200, (b) => b.data.length > 0],
  ['olmayan-uc', 404]
]

let failed = 0
for (const [path, status, check] of cases) {
  try {
    const res = await fetch(`${base}/${path}`)
    const body = await res.json()
    const pass = res.status === status && (!check || check(body))
    if (!pass) failed++
    console.log(`${pass ? 'OK  ' : 'HATA'} ${res.status} /${path}`)
  } catch (err) {
    failed++
    console.log(`HATA /${path}: ${err.message} (API çalışıyor mu? npm run api)`)
  }
}
console.log(failed ? `\n${failed} test başarısız` : `\nTüm ${cases.length} test geçti`)
process.exit(failed ? 1 : 0)
