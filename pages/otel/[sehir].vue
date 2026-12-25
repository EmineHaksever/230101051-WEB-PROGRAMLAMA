<script setup lang="ts">
import type { Brand, Category, City, Product } from '~/types'

definePageMeta({ sideRail: true })

const route = useRoute()
const { data: cities, error: cityError } = await useApiData<City[]>('destination-cities', '/cities')
if (cityError.value) throw createError({ statusCode: 502, statusMessage: 'City API unavailable' })
const city = cities.value?.find((c) => c.slug === route.params.sehir)
if (!city) throw createError({ statusCode: 404, message: 'Şehir bulunamadı' })
useSeoPage({
  title: city.name + ' Otelleri',
  description: city.name + ' otellerini konum, yıldız, puan ve tesis özelliklerine göre filtreleyin; size uygun konaklamayı seçin.'
})

const [{ data, pending, error, refresh }, { data: brands }, { data: categories }] = await Promise.all([
  useDestinationProducts('hotel', city.name),
  useApiData<Brand[]>('brands-hotel', '/brands', { type: 'hotel' }),
  useApiData<Category[]>('hotel-types', '/categories', { parent: 'otel' })
])

const favorites = useFavoritesStore()
const { toggleFavorite } = useCartActions()
const mounted = ref(false)
onMounted(() => { mounted.value = true })

const { get, list, set, toggle, clear } = useQueryFilters()
const districts = computed(() => countOptions((data.value ?? []).map(hotelDistrict)).map(({ value, label }) => ({ value, label })))
const toOption = ({ slug, name }: { slug: string; name: string }) => ({ value: slug, label: name })
const checkboxGroups = computed(() => [
  { key: 'category', title: 'Otel Tipi', options: (categories.value ?? []).map(toOption) },
  { key: 'brand', title: 'Zincir Oteller', options: (brands.value ?? []).map(toOption) },
  {
    key: 'feature',
    title: 'Tesis Özellikleri',
    options: [...new Set(data.value?.flatMap((p) => p.features) ?? [])].map((name) => ({ value: name, label: name }))
  }
])

const starOptions = [5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${n} Yıldız` }))
const scoreOptions = [9, 8, 7, 6].map((n) => ({ value: String(n), label: `${guestLabel(n)} ${n}+` }))
const filterKeys = ['district', 'score', 'stars', 'category', 'brand', 'feature']
const activeCount = computed(() => filterKeys.reduce((sum, key) => sum + list(key).length, 0))
const sorts = { recommended: 'Önerilen', stars: 'En Çok Yıldızlı', rating: 'En Yüksek Puan' } as const
type SortKey = keyof typeof sorts

const sort = computed<SortKey>(() => (get('sort') === 'stars' ? 'stars' : get('sort') === 'rating' ? 'rating' : 'recommended'))

const hotels = computed(() => {
  const matches = (key: string, values: string[]) => !list(key).length || list(key).some((v) => values.includes(v))
  const result = (data.value ?? []).filter((p) => {
    const district = hotelDistrict(p)
    return (
      p.rating * 2 >= (Number(get('score')) || 0) &&
      matches('district', district ? [district] : []) &&
      matches('stars', [String(hotelStars(p))]) &&
      matches('category', p.categorySlugs) &&
      matches('brand', [p.brandSlug]) &&
      list('feature').every((f) => p.features.includes(f))
    )
  })
  if (sort.value === 'stars') result.sort((a, b) => hotelStars(b) - hotelStars(a))
  if (sort.value === 'rating') result.sort((a, b) => b.rating - a.rating)
  return result
})
</script>

<template>
  <div>
    <SearchHero type="hotel" :title="city.name + ' Otelleri\nTurna Klon’da'" :initial-from="city.name" landing compact />

    <div class="city-page">
      <div class="container city-page__in">
        <BreadcrumbTrail
          class="city-bc"
          :items="[{ label: 'Otel', to: '/otel' }, { label: city.name + ' Otelleri', to: route.path }]"
        />

        <ErrorState v-if="error" :message="apiErrorMessage(error)" @retry="refresh()" />
        <BaseSkeleton v-else-if="pending && !data" height="480px" radius="12px" />

        <div v-else class="listing">
          <FilterSidebar :total="hotels.length" :active-count="activeCount" @clear="clear(filterKeys)">
            <FilterSection title="İlçe / Bölge">
              <FilterOptions :options="districts" :selected="list('district')" search="İlçe veya bölge ara" @toggle="toggle('district', $event)" />
            </FilterSection>
            <FilterSection title="Misafir Puanı">
              <FilterOptions type="radio" name="score" :options="scoreOptions" :selected="list('score')" @toggle="set({ score: $event })" />
            </FilterSection>
            <FilterSection title="Otel Yıldızları">
              <FilterOptions :options="starOptions" :selected="list('stars')" @toggle="toggle('stars', $event)">
                <template #option="{ option }">
                  {{ option.label }} <span class="stars" aria-hidden="true"><BaseIcon v-for="i in Number(option.value)" :key="i" name="star" :size="14" /></span>
                </template>
              </FilterOptions>
            </FilterSection>
            <FilterSection v-for="g in checkboxGroups" :key="g.key" :title="g.title">
              <FilterOptions :options="g.options" :selected="list(g.key)" @toggle="toggle(g.key, $event)" />
            </FilterSection>
          </FilterSidebar>

          <section class="results">
            <SectionHeader class="results__head" :title="city.name" :subtitle="hotels.length + ' otel listelenmektedir.'" />

            <DealStrip />

            <nav class="sort-tabs" aria-label="Sıralama seçenekleri">
              <button
                v-for="(label, key) in sorts"
                :key="key"
                type="button"
                class="sort-tabs__btn"
                :aria-pressed="sort === key"
                @click="set({ sort: key === 'recommended' ? '' : key })"
              >
                {{ label }}
              </button>
            </nav>

            <div v-if="hotels.length" class="hotel-list">
              <CityHotelCard
                v-for="p in hotels"
                :key="p.id"
                :hotel="p"
                :favorite="mounted && favorites.isFavorite(p.id)"
                @toggle="toggleFavorite(p)"
              />
            </div>

            <EmptyState
              v-else
              class="results__empty"
              icon="search"
              title="Uygun otel bulunamadı"
              text="Filtreleri temizleyebilir veya başka bir şehir seçebilirsiniz."
            >
              <BaseButton v-if="activeCount" variant="secondary" @click="clear(filterKeys)">Filtreleri temizle</BaseButton>
            </EmptyState>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.city-page {
  background: var(--c-bg-soft);
  padding: 20px 0 56px;
}

.city-bc :deep(ol) {
  flex-wrap: nowrap;
  overflow-x: auto;
  white-space: nowrap;
  font-size: 14px;
  line-height: 20px;
}

.city-bc :deep(span) {
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
}

.listing {
  margin-top: 24px;
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}

.stars {
  display: inline-flex;
  gap: 1px;
  margin-left: 4px;
  vertical-align: -2px;
  color: #f5b400;
}

.results {
  min-width: 0;
}

.results__head {
  margin-bottom: 16px;
}

.results__head :deep(.sh__title) {
  font-size: 23px;
  line-height: 32px;
  font-weight: 600;
  color: var(--c-text);
}

.results__head :deep(.sh__sub) {
  font-size: 14px;
  line-height: 20px;
  color: #585b5e;
  margin-top: 2px;
}

.sort-tabs {
  margin-top: 16px;
  height: 56px;
  padding: 0 16px;
  border-radius: 10px;
  background: #fff;
  display: flex;
  align-items: stretch;
}

.sort-tabs__btn {
  flex: 1;
  min-width: 0;
  border: 0;
  border-bottom: 2px solid transparent;
  background: none;
  padding: 0 8px;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  color: var(--c-text);
  transition: color 0.15s ease, border-color 0.15s ease;
}

.sort-tabs__btn[aria-pressed='true'] {
  color: var(--c-primary);
  border-bottom-color: var(--c-primary);
}

.hotel-list {
  margin-top: 40px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.results__empty {
  margin-top: 40px;
}

@media (max-width: 991px) {
  .listing {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 575px) {
  .sort-tabs {
    height: auto;
    min-height: 48px;
    padding: 0 8px;
  }

  .sort-tabs__btn {
    padding: 10px 4px;
    font-size: 13px;
  }

  .hotel-list {
    margin-top: 24px;
  }
}
</style>
