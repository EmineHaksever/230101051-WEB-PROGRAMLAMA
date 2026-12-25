<script setup lang="ts">
// SAYFA: Kategori listesi (SSR, dinamik rota). Filtre, sıralama ve sayfalama adres çubuğunda tutulur.
import type { Category } from '~/types'

interface CategoryDetail { category: Category; parent: Category | null; children: Category[] }
definePageMeta({ sideRail: true })

const route = useRoute()
const slug = computed(() => String(route.params.slug))
const { data: info, pending: infoPending, error: infoError, refresh: refreshInfo } = await useApiData<CategoryDetail>(() => `category-${slug.value}`, () => `/categories/${slug.value}`)
if (infoError.value?.statusCode === 404) throw createError({ statusCode: 404, statusMessage: 'Kategori bulunamadı', fatal: true })

const { apiQuery } = useListingQuery()
const query = computed(() => ({ ...apiQuery.value, category: slug.value }))
const { data, pending, error, refresh } = await useProductList(() => `cat-${JSON.stringify(query.value)}`, query)

const crumbs = computed(() => {
  const c = info.value
  if (!c) return []
  return [...(c.parent ? [{ label: c.parent.name, to: `/kategori/${c.parent.slug}` }] : []), { label: c.category.name, to: `/kategori/${c.category.slug}` }]
})
const siblings = computed(() => (info.value?.children.length ? info.value.children : []))
useSeoPage({
  title: () => info.value?.category.name ?? 'Kategori',
  description: () => info.value?.category.description ?? 'Seyahat seçenekleri',
  photo: () => info.value?.category.photo
})
</script>

<template>
  <div class="container section">
    <BreadcrumbTrail :items="crumbs" />
    <BaseSkeleton v-if="infoPending && !info" height="80px" radius="10px" />
    <ErrorState v-else-if="infoError" :message="apiErrorMessage(infoError)" @retry="refreshInfo()" />
    <header v-else-if="info" class="cat-head">
      <div>
        <h1><BaseIcon :name="productTypeIcons[info.category.type]" :size="32" />{{ info.category.name }}</h1>
        <p>{{ info.category.description }}</p>
      </div>
    </header>
    <EmptyState v-else title="Kategori bilgisi bulunamadı" />
    <nav v-if="siblings.length" class="cat-subs" aria-label="Alt kategoriler">
      <NuxtLink v-for="c in siblings" :key="c.slug" :to="`/kategori/${c.slug}`"><BaseTag>{{ c.name }} <span class="muted">{{ c.productCount }}</span></BaseTag></NuxtLink>
    </nav>
    <ProductListing :result="data" :pending="pending" :error="error ? apiErrorMessage(error) : ''" @retry="refresh()" />
  </div>
</template>

<style scoped>
.cat-head { margin: 16px 0 18px; }
.cat-head h1 { display: flex; align-items: center; gap: 10px; font-size: 30px; }
.cat-head p { color: var(--c-text-soft); margin-top: 6px; max-width: 760px; }
.cat-subs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 22px; }
.cat-subs a:hover :deep(.tag) { border-color: var(--c-purple); color: var(--c-purple); }
@media (max-width: 767px) { .cat-head h1 { font-size: 23px; } }
</style>
