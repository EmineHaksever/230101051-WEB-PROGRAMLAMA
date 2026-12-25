<script setup lang="ts">
// SAYFA: Marka (firma) sayfası (SSR, dinamik rota): havayolu, otel zinciri, otobüs ya da feribot firması ve ürünleri.
import type { Brand } from '~/types'

definePageMeta({ sideRail: true })

const route = useRoute()
const slug = computed(() => String(route.params.slug))
const { data: brand, pending: brandPending, error: brandError, refresh: refreshBrand } = await useApiData<Brand>(() => `brand-${slug.value}`, () => `/brands/${slug.value}`)
if (brandError.value?.statusCode === 404) throw createError({ statusCode: 404, statusMessage: 'Firma bulunamadı', fatal: true })

const { apiQuery } = useListingQuery()
const query = computed(() => ({ ...apiQuery.value, brand: [slug.value] }))
const { data, pending, error, refresh } = await useProductList(() => `brand-list-${JSON.stringify(query.value)}`, query)
useSeoPage({
  title: () => (brand.value ? `${brand.value.name} – ${productTypeLabels[brand.value.type]} seçenekleri` : 'Firma'),
  description: () => brand.value?.description ?? ''
})

const failedLogos = ref(new Set<string>())
const mounted = ref(false)
onMounted(() => { mounted.value = true })

function checkLogo(element: unknown, slug: string) {
  if (element instanceof HTMLImageElement && element.complete && !element.naturalWidth) {
    failedLogos.value.add(slug)
  }
}
</script>

<template>
  <div class="container section">
    <BreadcrumbTrail :items="brand ? [{ label: productTypeLabels[brand.type], to: productLandingPaths[brand.type] }, { label: brand.name, to: `/marka/${brand.slug}` }] : []" />
    <BaseSkeleton v-if="brandPending && !brand" height="120px" radius="10px" />
    <ErrorState v-else-if="brandError" :message="apiErrorMessage(brandError)" @retry="refreshBrand()" />
    <header v-else-if="brand" class="br-head" :style="{ '--tone': brand.color }">
      <img
        v-if="hasBrandLogo(brand.slug) && !failedLogos.has(brand.slug)"
        :key="brand.slug"
        :ref="mounted ? el => checkLogo(el, slug) : undefined"
        :src="'/brands/' + brand.slug + '.png'"
        alt=""
        width="84"
        height="84"
        style="object-fit: contain"
        @error="mounted && failedLogos.add(brand.slug)"
      />
      <span v-else class="br-head__code">{{ brand.code }}</span>
      <div>
        <h1>{{ brand.name }}</h1>
        <p>{{ brand.description }}</p>
        <div class="br-head__meta">
          <BaseBadge tone="purple"><BaseIcon :name="productTypeIcons[brand.type]" :size="14" />{{ productTypeLabels[brand.type] }}</BaseBadge>
          <span><BaseIcon name="star" :size="16" />{{ brand.rating.toFixed(1) }} ortalama puan</span>
          <span>{{ brand.productCount }} seçenek</span>
        </div>
      </div>
    </header>
    <EmptyState v-else title="Firma bilgisi bulunamadı" />
    <ProductListing :result="data" :pending="pending" :error="error ? apiErrorMessage(error) : ''" :hide="['brand']" @retry="refresh()" />
  </div>
</template>

<style scoped>
.br-head { display: flex; gap: 20px; align-items: center; margin: 16px 0 26px; padding: 24px; border-radius: var(--radius-lg); background: linear-gradient(120deg, color-mix(in srgb, var(--tone) 14%, #fff), #fff); border: 1px solid var(--c-border); }
.br-head__code { width: 84px; height: 84px; flex-shrink: 0; border-radius: var(--radius); background: var(--tone); color: #fff; display: grid; place-items: center; font-size: 26px; font-weight: 800; font-family: var(--font-logo); }
.br-head h1 { font-size: 28px; }
.br-head p { color: var(--c-text-soft); margin: 4px 0 10px; max-width: 720px; }
.br-head__meta { display: flex; gap: 14px; flex-wrap: wrap; align-items: center; font-size: 13.5px; color: var(--c-text-soft); }
.br-head__meta span { display: inline-flex; align-items: center; gap: 4px; }
.br-head__meta .icon { color: #f5a623; }
@media (max-width: 575px) { .br-head { flex-direction: column; align-items: flex-start; } }
</style>
