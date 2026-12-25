<script setup lang="ts">
// SAYFA: Kampanya detayı (SSR, dinamik rota). Düzen Turna'daki kampanya sayfası gibidir:
// gri bantta başlık ve üç bilgi kutusu (satış dönemi, geçerlilik, kampanya kodu), altında açıklama ve
// sağda görsel + geri sayım, ardından ürüne göre arama bandı, kampanyaya uygun ürünler ve diğer kampanyalar.
import type { Campaign, ProductType } from '~/types'

definePageMeta({ sideRail: true })
const route = useRoute()
const slug = computed(() => String(route.params.slug))
const { data: campaign, pending: campaignPending, error, refresh } = await useApiData<Campaign>(() => `campaign-${slug.value}`, () => `/campaigns/${slug.value}`)
if (error.value?.statusCode === 404) throw createError({ statusCode: 404, statusMessage: 'Kampanya bulunamadı', fatal: true })
const { data: all } = await useApiData<Campaign[]>('campaigns-all', '/campaigns')
const others = computed(() => (all.value ?? []).filter((c) => c.slug !== slug.value))

const productQuery = computed(() => {
  const c = campaign.value
  if (!c) return { limit: 8 }
  if (c.categorySlug) return { category: c.categorySlug, limit: 8, sort: 'price-asc' }
  if (c.type !== 'all') return { type: c.type as ProductType, limit: 8, sort: 'price-asc' }
  return { limit: 8, sort: 'recommended' }
})
const { data: products, pending, error: productsError, refresh: refreshProducts } = useProductList(() => `campaign-products-${slug.value}`, productQuery)
const searchType = computed<ProductType>(() => (campaign.value && campaign.value.type !== 'all' ? campaign.value.type : 'flight'))
const searchTitle = computed(() => ({ flight: 'Uçak Bileti Ara', hotel: 'Otel Ara', bus: 'Otobüs Bileti Ara', car: 'Araç Ara', ferry: 'Feribot Bileti Ara' })[searchType.value])

const copied = ref(false)
async function copy(): Promise<void> {
  if (!campaign.value?.code) return
  try {
    await navigator.clipboard.writeText(campaign.value.code)
    copied.value = true
    useToast().success('Kod kopyalandı. Sepette kullanabilirsiniz.')
  } catch {
    useToast().info(`Kod: ${campaign.value.code}`)
  }
}
useSeoPage({ title: () => campaign.value?.title ?? 'Kampanya', description: () => campaign.value?.summary ?? '', photo: () => campaign.value?.photo })
</script>

<template>
  <div v-if="campaignPending && !campaign" class="container section">
    <BaseSkeleton width="65%" height="40px" />
    <div class="cd__info">
      <BaseSkeleton v-for="i in 3" :key="i" height="90px" />
    </div>
  </div>
  <ErrorState v-else-if="error" class="container section" :message="apiErrorMessage(error)" @retry="refresh()" />
  <EmptyState v-else-if="!campaign" class="container section" title="Kampanya bulunamadı" />
  <div v-else class="cd">
    <section class="cd__band">
      <div class="container">
        <BreadcrumbTrail :items="[{ label: 'Kampanyalar', to: '/kampanyalar' }, { label: campaign.title, to: `/kampanyalar/${campaign.slug}` }]" />
        <h1 class="cd__title">{{ campaign.title }}</h1>
        <p class="cd__sub">{{ campaign.discountText }} indirim</p>
        <div class="cd__info">
          <div class="cd__box"><BaseIcon name="calendar" :size="24" /><div><small>Kampanya Dönemi</small><strong>Son gün {{ formatDate(campaign.validUntil) }}</strong></div></div>
          <div class="cd__box"><BaseIcon :name="campaign.type === 'all' ? 'cart' : productTypeIcons[campaign.type]" :size="24" /><div><small>Geçerli Olduğu Ürün</small><strong>{{ campaign.type === 'all' ? 'Tüm ürünler' : productTypeLabels[campaign.type] }}</strong></div></div>
          <div class="cd__box cd__box--code">
            <BaseIcon name="tag" :size="24" />
            <div><small>Kampanya Kodu</small><strong class="cd__code">{{ campaign.code ?? 'Kod gerekmez' }}</strong></div>
            <button v-if="campaign.code" type="button" class="cd__copy" @click="copy">{{ copied ? 'Kopyalandı' : 'Kopyala' }}<BaseIcon name="copy" :size="15" /></button>
          </div>
        </div>
      </div>
    </section>

    <div class="container cd__body">
      <article class="cd__text">
        <p v-for="(d, i) in campaign.description" :key="i">{{ d }}</p>
        <h2>Kampanyadan nasıl faydalanılır?</h2>
        <ul><li v-for="t in campaign.terms" :key="t">{{ t }}</li></ul>
        <p v-if="campaign.code">Sepet sayfasındaki kupon alanına <strong>{{ campaign.code }}</strong> kodunu yazarak indirimi anında kullanabilirsiniz.</p>
        <p>Turna Klon, kampanya koşullarını değiştirme veya kampanyayı erken bitirme hakkını saklı tutar. (Demo kampanyadır.)</p>
      </article>
      <aside class="cd__side">
        <div class="cd__visual" :style="{ '--tone': campaign.color }">
          <img v-if="campaign.image" class="campaign-image" :src="campaign.image" :alt="campaign.title" width="598" height="516" />
          <BaseImage v-else :photo="campaign.photo" :alt="campaign.title" :width="800" ratio="4 / 3" eager />
          <span v-if="!campaign.image">{{ campaign.discountText }}</span>
        </div>
        <CountdownBox :until="campaign.validUntil" title="Kampanyanın bitmesine kalan süre" />
      </aside>
    </div>

    <section class="cd__search">
      <div class="container">
        <h2>{{ searchTitle }}</h2>
        <HeroSearch :key="searchType" :initial-type="searchType" compact />
      </div>
    </section>

    <div class="container cd__more">
      <ErrorState v-if="productsError && !pending" :message="apiErrorMessage(productsError)" @retry="refreshProducts()" />
      <EmptyState v-else-if="!pending && !products?.items.length" title="Kampanyaya uygun seçenek bulunamadı" />
      <ProductRail v-else title="Kampanyaya uygun seçenekler" :products="products?.items ?? []" :loading="pending && !products" />
      <CampaignCarousel v-if="others.length" :campaigns="others" title="Diğer Kampanyalar" link-text="Tüm kampanyalar" />
    </div>
  </div>
</template>

<style scoped>
.campaign-image { display: block; width: 100%; height: auto; }
.cd__band { background: #f2f2f7; padding: 24px 0 40px; }
.cd__title { font-size: 26px; font-weight: 600; margin-top: 16px; color: var(--c-text); }
.cd__sub { color: #6b6b80; font-size: 14px; margin-top: 4px; }
.cd__info { display: grid; grid-template-columns: repeat(3, 1fr); margin-top: 22px; background: #fff; border-radius: 12px; border: 1px solid #ececf3; }
.cd__box { display: flex; align-items: center; gap: 14px; padding: 22px 24px; color: var(--c-text); }
.cd__box + .cd__box { border-left: 1px solid #ececf3; }
.cd__box small { display: block; font-size: 12.5px; color: #6b6b80; }
.cd__box strong { font-size: 14px; font-weight: 600; }
.cd__code { color: var(--c-primary); letter-spacing: 0.5px; }
.cd__copy { margin-left: auto; display: inline-flex; align-items: center; gap: 6px; border: 0; border-radius: 8px; background: var(--c-primary); color: #fff; font-weight: 600; font-size: 13px; padding: 8px 14px; }
.cd__body { display: grid; grid-template-columns: 1fr 360px; gap: 40px; padding-top: 36px; padding-bottom: 48px; align-items: start; }
.cd__text { font-size: 14px; line-height: 1.7; color: #3a3a4e; display: flex; flex-direction: column; gap: 12px; }
.cd__text h2 { font-size: 15px; font-weight: 600; color: var(--c-text); margin-top: 8px; }
.cd__text ul { list-style: disc; padding-left: 20px; display: flex; flex-direction: column; gap: 4px; }
.cd__side { display: flex; flex-direction: column; gap: 20px; position: sticky; top: calc(var(--header-h) + 16px); }
.cd__visual { position: relative; border-radius: 14px; overflow: hidden; }
.cd__visual span { position: absolute; left: 16px; top: 16px; background: var(--tone); color: #fff; font-size: 28px; font-weight: 700; padding: 4px 14px; border-radius: 10px; }
.cd__search { background: #f2f2f7; padding: 40px 0 44px; }
.cd__search h2 { font-size: 22px; font-weight: 600; margin-bottom: 18px; }
.cd__more { display: flex; flex-direction: column; gap: 56px; padding-top: 48px; }
@media (max-width: 991px) {
  .cd__body { grid-template-columns: 1fr; }
  .cd__side { position: static; }
  .cd__info { grid-template-columns: 1fr; }
  .cd__box + .cd__box { border-left: 0; border-top: 1px solid #ececf3; }
}
</style>
