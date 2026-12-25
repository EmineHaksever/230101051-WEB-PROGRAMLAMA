<script setup lang="ts">
// SAYFA: Kampanyalar (SSR). turna.com düzeni: gri üst bantta başlık ve ürün türü kartları,
// altında arama kutulu 4 sütunlu kampanya ızgarası. Tür seçimi ?tur= sorgusunda tutulur.
import type { Campaign, ProductType } from '~/types'
import type { IconName } from '~/utils/icons'

definePageMeta({ sideRail: true })
const route = useRoute()
const tabs: Array<{ value: ProductType | 'all'; label: string; icon: IconName }> = [
  { value: 'all', label: 'Tüm Kampanyalar', icon: 'tag' },
  { value: 'flight', label: 'Uçak Kampanyaları', icon: 'plane' },
  { value: 'hotel', label: 'Otel Kampanyaları', icon: 'bed' },
  { value: 'bus', label: 'Otobüs Kampanyaları', icon: 'bus' },
  { value: 'car', label: 'Araç Kiralama Kampanyaları', icon: 'car' },
  { value: 'ferry', label: 'Feribot Kampanyaları', icon: 'ship' }
]
const active = computed(() => tabs.find((t) => t.value === route.query.tur)?.value ?? 'all')
const q = ref('')
const { data, pending, error, refresh } = await useApiData<Campaign[]>('campaigns', '/campaigns')
const list = computed(() => {
  const term = q.value.trim().toLocaleLowerCase('tr')
  return (data.value ?? []).filter((c) => (active.value === 'all' || c.type === active.value || c.type === 'all')
    && (!term || c.title.toLocaleLowerCase('tr').includes(term)))
})
useSeoPage({ title: 'Kampanyalar', description: 'Uçak, otel, otobüs, araç kiralama ve feribot için güncel indirim kodları ve fırsatlar.', photo: 1450360 })
</script>

<template>
  <div>
    <section class="camp-top">
      <div class="container">
        <BreadcrumbTrail :items="[{ label: 'Kampanyalar', to: '/kampanyalar' }]" />
        <h1 class="camp-title">Kampanyalar</h1>
        <p class="camp-sub">Yolculuğunu planlarken indirimlerden yararlan.</p>
        <nav class="camp-tabs" aria-label="Kampanya türü">
          <NuxtLink v-for="t in tabs" :key="t.value" :to="t.value === 'all' ? '/kampanyalar' : { path: '/kampanyalar', query: { tur: t.value } }"
            :class="{ on: active === t.value }" :aria-current="active === t.value ? 'page' : undefined">
            <BaseIcon :name="t.icon" :size="28" class="camp-tabs__ic" />
            <span>{{ t.label }}</span>
          </NuxtLink>
        </nav>
      </div>
    </section>
    <section class="container camp-list">
      <div class="camp-head">
        <h2>{{ tabs.find((t) => t.value === active)?.label }}</h2>
        <label class="camp-search">
          <span class="sr-only">Kampanya ara</span>
          <input v-model="q" type="search" placeholder="Kampanya ara">
          <BaseIcon name="search" :size="20" />
        </label>
      </div>
      <ErrorState v-if="error" :message="apiErrorMessage(error)" @retry="refresh()" />
      <div v-else-if="pending && !data" class="camp-grid"><BaseSkeleton v-for="i in 8" :key="i" height="412px" /></div>
      <EmptyState v-else-if="!list.length" icon="ticket" title="Kampanya bulunamadı" text="Diğer türlere göz atabilir ya da aramayı değiştirebilirsiniz." action-label="Tüm kampanyalar" action-to="/kampanyalar" />
      <div v-else class="camp-grid"><CampaignCard v-for="c in list" :key="c.slug" :campaign="c" /></div>
    </section>
  </div>
</template>

<style scoped>
/* turna.com 1440px: gri bant (#f5f5f9), 36/45 başlık, 198x74 tür kartları (12px ara),
   beyaz alanda 29/38 başlık + 272x50 hap arama kutusu, 294px kartlı 4 sütun (24px ara). */
.camp-top { background: #f5f5f9; padding: 40px 0 40px; }
.camp-title { font-size: 36px; line-height: 45px; font-weight: 600; margin-top: 24px; }
.camp-sub { margin-top: 8px; font-size: 16px; line-height: 21px; color: #585b5e; }
.camp-tabs { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 12px; margin-top: 24px; }
.camp-tabs a { display: flex; align-items: center; gap: 8px; height: 74px; padding: 0 15px; background: #fff; border: 1px solid transparent; border-radius: 10px; font-size: 14px; line-height: 19px; font-weight: 500; color: #000137; }
.camp-tabs__ic { width: 40px; height: 40px; padding: 6px; }
.camp-tabs a span { max-width: 110px; }
.camp-tabs a:hover { border-color: rgba(1, 0, 127, 0.3); }
.camp-tabs .on { border-color: rgba(1, 0, 127, 0.8); color: #01007f; font-weight: 600; box-shadow: 0 4px 12px rgba(1, 0, 127, 0.08); }
.camp-list { padding-top: 48px; padding-bottom: 72px; }
.camp-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 32px; }
.camp-head h2 { font-size: 29px; line-height: 38px; font-weight: 600; }
.camp-search { position: relative; flex: 0 0 272px; }
.camp-search input { width: 100%; height: 50px; padding: 0 48px 0 20px; background: #f5f5f9; border: 1px solid #e1e1ef; border-radius: 99px; font-size: 16px; }
.camp-search input:focus { outline: 2px solid var(--c-primary); outline-offset: 1px; }
.camp-search :deep(.icon) { position: absolute; right: 16px; top: 15px; pointer-events: none; }
.camp-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px; }
@media (max-width: 1279px) { .camp-tabs { grid-template-columns: repeat(3, minmax(0, 1fr)); } .camp-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 991px) { .camp-grid { grid-template-columns: repeat(2, 1fr); } .camp-tabs { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 575px) { .camp-grid { grid-template-columns: 1fr; } .camp-head { flex-direction: column; align-items: stretch; } .camp-search { flex-basis: auto; } }
</style>
