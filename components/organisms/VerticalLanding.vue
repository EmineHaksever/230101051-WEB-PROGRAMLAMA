<script setup lang="ts">
// ORGANİZMA: Ürün tanıtım sayfası düzeni (uçak, otel, otobüs, araç, feribot). turna.com'daki gibi her ürün sekmesi kendi
// sayfasını açar: üstte başlık, zemine karışan fotoğraf ve arama kutusu; altında sayfa yolu ve ürün bölümleri.
// Veriyi sayfa çeker (useLandingData), burada yalnızca yükleniyor/hata/boş durumları ve yerleşim vardır.
import type { Brand, HomeContent, ProductType } from '~/types'

const props = withDefaults(defineProps<{ type: ProductType; title: string; crumb: string; data?: HomeContent | null; brands?: Brand[] | null; pending?: boolean; error?: string }>(), {
  data: null, brands: null, pending: false, error: ''
})
defineEmits<{ retry: [] }>()
const catalog = useCatalogStore()
onMounted(() => catalog.loadRecent())
const hasContent = computed(() => hasHomeContent(props.data))
</script>

<template>
  <div class="lp">
    <SearchHero :type="type" :title="title" landing />
    <div class="container lp__crumb"><BreadcrumbTrail :items="[{ label: crumb, to: productLandingPaths[type] }]" /></div>
    <div v-if="error" class="container section"><ErrorState :message="error" @retry="$emit('retry')" /></div>
    <div v-else-if="pending && !data" class="container lp__skel"><BaseSkeleton height="150px" radius="10px" /></div>
    <VerticalSections v-else-if="data && hasContent" :type="type" :brands="brands ?? []" :data="data" class="lp__body" />
    <div v-else-if="data" class="container section">
      <EmptyState icon="search" title="Şu anda gösterilecek içerik yok" text="Kampanya ve fırsatlar birazdan burada görünecek." />
    </div>
  </div>
</template>

<style scoped>
.lp { overflow-x: clip; }
.lp__crumb { padding-top: 16px; }
.lp__body :deep(.hsx--first) { padding-top: 32px; }
.lp__skel { padding-top: 32px; }
</style>
