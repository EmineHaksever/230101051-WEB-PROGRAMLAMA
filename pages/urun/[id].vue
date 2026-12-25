<script setup lang="ts">
// SAYFA: Ürün detayı (SSR, dinamik rota). Galeri, seçenekler (varyant), adet, sepete ekle, değerlendirmeler ve benzer ürünler.
definePageMeta({ sideRail: true })

const route = useRoute()
const id = computed(() => String(route.params.id))
const { data: product, pending: productPending, error, refresh } = await useProduct(id)
if (error.value?.statusCode === 404) throw createError({ statusCode: 404, statusMessage: 'Ürün bulunamadı', fatal: true })
const { data: similar, pending: similarPending, error: similarError, refresh: refreshSimilar } = useSimilarProducts(id)

const catalog = useCatalogStore()
const favorites = useFavoritesStore()
const { addToCart, toggleFavorite } = useCartActions()
const brand = computed(() => (product.value ? catalog.brandBySlug(product.value.brandSlug) : undefined))
const variantId = ref(product.value?.variants[0]?.id ?? '')
watch(product, (p) => { variantId.value = p?.variants[0]?.id ?? '' })
const variant = computed(() => product.value?.variants.find((v) => v.id === variantId.value) ?? product.value?.variants[0])
const quantity = ref(1)
const isHotel = computed(() => product.value?.type === 'hotel')
const isTrip = computed(() => !!product.value && isTripType(product.value.type))
const quantityLabel = computed(() => (product.value?.unit === 'gece' ? 'Gece' : product.value?.unit === 'gün' ? 'Gün' : 'Yolcu'))

const crumbs = computed(() => {
  const p = product.value
  if (!p) return []
  const main = productTypeCategory[p.type]
  const sub = p.categorySlugs.find((s) => s !== main)
  const subCat = sub ? catalog.categoryBySlug(sub) : undefined
  return [
    { label: catalog.categoryBySlug(main)?.name ?? productTypeLabels[p.type], to: productLandingPaths[p.type] },
    ...(subCat ? [{ label: subCat.name, to: `/kategori/${subCat.slug}` }] : []),
    { label: p.title, to: `/urun/${p.id}` }
  ]
})

onMounted(() => { if (product.value) catalog.addRecent(product.value) })
watch(product, (p) => { if (p && import.meta.client) catalog.addRecent(p) })

async function add(): Promise<void> {
  if (product.value) await addToCart(product.value, variant.value, quantity.value)
}
async function buyNow(): Promise<void> {
  await add()
  await navigateTo('/sepet')
}
useSeoPage({
  title: () => product.value?.title ?? 'Ürün',
  description: () => (product.value ? `${product.value.subtitle}. ${product.value.description}`.slice(0, 160) : ''),
  photo: () => product.value?.photos[0]
})
</script>

<template>
  <div v-if="productPending && !product" class="container section">
    <div class="pd">
      <BaseSkeleton height="360px" radius="12px" />
      <div class="pd__info">
        <BaseSkeleton width="85%" height="36px" />
        <BaseSkeleton width="60%" height="20px" />
        <div class="pd__buy"><BaseSkeleton width="140px" height="48px" /></div>
      </div>
    </div>
  </div>
  <div v-else-if="error" class="container section">
    <ErrorState :message="apiErrorMessage(error)" @retry="refresh()" />
  </div>
  <div v-else-if="product && isHotel" class="hd-hotel">
    <div class="container hd-hotel__top">
      <BreadcrumbTrail :items="crumbs" />
      <HotelHeader :product="product" :brand="brand" />
      <HotelGalleryGrid :photos="product.photos" :alt="product.title" />
    </div>
    <HotelTabs />
    <div class="container hd-hotel__overview">
      <HotelOverview :product="product" />
    </div>
    <HotelRooms :product="product" />
    <div class="hd-hotel__after">
      <div class="container hd-hotel__after-inner">
        <ReviewSection class="hd-hotel__rev" :product-id="product.id" :product-title="product.title" :rating="product.rating" :review-count="product.reviewCount" />
        <HotelPolicies :product="product" :brand="brand" />
        <ErrorState v-if="similarError && !similarPending" :message="apiErrorMessage(similarError)" @retry="refreshSimilar()" />
        <EmptyState v-else-if="!similarPending && !similar?.length" title="Benzer otel bulunamadı" />
        <ProductRail v-else title="Bu Otele Yakın Diğer Oteller" :products="similar ?? []" :loading="similarPending" />
      </div>
    </div>
  </div>
  <div v-else-if="product" class="container section">
    <BreadcrumbTrail :items="crumbs" />
    <div class="pd">
          <ProductGallery :photos="product.photos" :alt="product.title" :type="product.type" />
          <div class="pd__info">
            <div class="pd__badges">
              <BaseBadge tone="purple"><BaseIcon :name="productTypeIcons[product.type]" :size="14" />{{ productTypeLabels[product.type] }}</BaseBadge>
              <BaseBadge v-if="product.stock <= 5" tone="danger">Son {{ product.stock }} yer</BaseBadge>
              <BaseBadge v-for="t in product.tags.slice(0, 2)" :key="t" tone="neutral">{{ t }}</BaseBadge>
            </div>
            <h1>{{ product.title }}</h1>
            <p class="pd__sub">
              <NuxtLink v-if="brand" :to="`/marka/${brand.slug}`" class="pd__brand">{{ brand.name }}</NuxtLink>
              {{ product.subtitle.split(' · ').slice(brand ? 1 : 0).join(' · ') }}
            </p>
            <a href="#yorumlar" class="pd__rating"><BaseRating :value="product.rating" /> <strong>{{ product.rating.toFixed(1) }}</strong> · {{ product.reviewCount }} değerlendirme</a>

            <div v-if="isTrip" class="pd__trip">
              <div><strong>{{ product.time }}</strong><span>{{ product.from }}</span></div>
              <div class="pd__line"><span>{{ formatDuration(product.duration) }}</span></div>
              <div><strong>{{ product.arrivalTime }}</strong><span>{{ product.to }}</span></div>
              <p class="pd__date"><BaseIcon name="calendar" :size="16" />{{ formatDate(product.date ?? '') }}</p>
            </div>
            <p v-else class="pd__loc"><BaseIcon name="pin" :size="18" />{{ product.city }}<template v-if="product.from"> · {{ product.from }}</template></p>

            <h2 class="pd__h2">Seçenekler</h2>
            <div class="pd__variants">
              <VariantOption v-for="v in product.variants" :key="v.id" :variant="v" :unit="product.unit" :selected="v.id === variant?.id" @select="variantId = v.id" />
            </div>

            <div class="pd__buy">
              <div class="pd__qty"><span>{{ quantityLabel }}</span><QuantitySelector v-model="quantity" :max="Math.min(9, product.stock)" :label="quantityLabel" /></div>
              <div class="pd__total"><span class="muted">Toplam</span><BasePrice :value="(variant?.price ?? product.price) * quantity" size="lg" /></div>
            </div>
            <div class="pd__btns">
              <BaseButton size="lg" icon="cart" @click="add">Sepete ekle</BaseButton>
              <BaseButton size="lg" variant="purple" @click="buyNow">Hemen al</BaseButton>
              <ClientOnly>
                <button type="button" class="pd__fav" :class="{ on: favorites.isFavorite(product.id) }" :aria-pressed="favorites.isFavorite(product.id)" aria-label="Favorilere ekle" @click="toggleFavorite(product)">
                  <BaseIcon :name="favorites.isFavorite(product.id) ? 'heart' : 'heartOutline'" :size="26" />
                </button>
              </ClientOnly>
            </div>
          </div>
        </div>

        <section class="section pd__about">
          <div>
            <h2 class="section-title">Açıklama</h2>
            <p>{{ product.description }}</p>
          </div>
          <div>
            <h2 class="section-title">Öne çıkanlar</h2>
            <ul class="pd__features"><li v-for="f in product.features" :key="f"><BaseIcon name="checkCircle" :size="18" />{{ f }}</li></ul>
          </div>
        </section>

    <ReviewSection class="section" :product-id="product.id" :product-title="product.title" :rating="product.rating" :review-count="product.reviewCount" />
    <ErrorState v-if="similarError && !similarPending" class="section" :message="apiErrorMessage(similarError)" @retry="refreshSimilar()" />
    <EmptyState v-else-if="!similarPending && !similar?.length" class="section" title="Benzer seçenek bulunamadı" />
    <ProductRail v-else class="section" title="Benzer seçenekler" :products="similar ?? []" :loading="similarPending" />
  </div>
  <div v-else class="container section">
    <EmptyState title="Ürün bulunamadı" />
  </div>
</template>

<style scoped>
.pd { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 36px; margin-top: 16px; align-items: start; }
.pd__info { display: flex; flex-direction: column; gap: 10px; }
.pd__badges { display: flex; gap: 6px; flex-wrap: wrap; }
.pd h1 { font-size: 28px; line-height: 1.2; }
.pd__sub { color: var(--c-text-soft); }
.pd__brand { color: var(--c-purple); font-weight: 700; margin-right: 4px; }
.pd__rating { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; color: var(--c-text-soft); }
.pd__trip { display: grid; grid-template-columns: auto 1fr auto; gap: 14px; align-items: center; padding: 16px; border-radius: var(--radius); background: var(--c-bg-soft); }
.pd__trip div { display: flex; flex-direction: column; font-size: 13px; color: var(--c-text-soft); }
.pd__trip strong { font-size: 22px; color: var(--c-text); }
.pd__line { position: relative; align-items: center; }
.pd__line::before { content: ''; position: absolute; top: 50%; left: 0; right: 0; border-top: 2px dashed #c7c7d6; }
.pd__line span { position: relative; background: var(--c-bg-soft); padding: 0 8px; }
.pd__date { grid-column: 1 / -1; display: flex; align-items: center; gap: 6px; font-size: 13.5px; }
.pd__loc { display: flex; align-items: center; gap: 6px; color: var(--c-text-soft); }
.pd__h2 { font-size: 17px; margin-top: 8px; }
.pd__variants { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px; }
.pd__buy { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; padding-top: 12px; border-top: 1px solid var(--c-border); margin-top: 6px; }
.pd__qty, .pd__total { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 600; color: var(--c-text-soft); }
.pd__total { align-items: flex-end; }
.pd__btns { display: flex; gap: 10px; }
.pd__btns > .btn { flex: 1; }
.pd__fav { width: 54px; height: 54px; flex-shrink: 0; border-radius: var(--radius-sm); border: 1.5px solid var(--c-border); background: #fff; display: grid; place-items: center; color: var(--c-text-soft); }
.pd__fav.on { color: var(--c-danger); border-color: var(--c-danger); }
.pd__about { display: grid; grid-template-columns: 1.4fr 1fr; gap: 36px; }
.pd__about p { color: var(--c-text-soft); line-height: 1.7; }
.pd__features { display: flex; flex-direction: column; gap: 8px; }
.pd__features li { display: flex; gap: 8px; align-items: center; }
.pd__features .icon { color: var(--c-success); }
.hd-hotel__top { padding-top: 24px; }
.hd-hotel :deep(.bc ol) { font-size: 14px; line-height: 20px; }
.hd-hotel :deep(.hd-sec),
.hd-hotel :deep(#yorumlar) { scroll-margin-top: calc(var(--header-h) + 64px); }
.hd-hotel__overview :deep(.ho) { border-bottom: 0; padding: 32px 0 40px; }
.hd-hotel__after { background: #fff; padding-block: 48px; }
.hd-hotel__after-inner { display: flex; flex-direction: column; gap: 48px; }
.hd-hotel__after :deep(.hp) { display: flex; flex-direction: column; gap: 48px; }
.hd-hotel__after :deep(.hp__sec) { padding: 0; border-bottom: 0; }
.hd-hotel__after :deep(.section-title) { font-size: 29px; line-height: 40px; font-weight: 600; margin-bottom: 24px; }
.hd-hotel__rev { padding: 0; border-bottom: 0; }
@media (max-width: 991px) { .pd, .pd__about { grid-template-columns: 1fr; gap: 22px; } }
@media (max-width: 767px) {
  .hd-hotel__top { padding-top: 16px; }
  .hd-hotel__after { padding-block: 32px; }
  .hd-hotel__after-inner,
  .hd-hotel__after :deep(.hp) { gap: 32px; }
  .hd-hotel__after :deep(.section-title) { font-size: 22px; line-height: 28px; margin-bottom: 16px; }
  .hd-hotel :deep(.hd-sec),
  .hd-hotel :deep(#yorumlar) { scroll-margin-top: 118px; }
}
@media (max-width: 575px) { .pd h1 { font-size: 22px; } .pd__btns { flex-wrap: wrap; } }
</style>
