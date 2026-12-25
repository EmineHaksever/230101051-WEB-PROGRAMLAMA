<script setup lang="ts">
// ORGANİZMA: Ürün ızgarası. Yükleniyor (iskelet), hata ve boş durumlarını kendisi gösterir.
// Favori, hızlı bakış ve sepete ekle olaylarını store'lara bağlar.
import type { Product } from '~/types'

withDefaults(defineProps<{ products: Product[]; loading?: boolean; error?: string; emptyTitle?: string; emptyText?: string; columns?: number }>(), {
  loading: false, error: '', emptyTitle: 'Sonuç bulunamadı', emptyText: 'Filtreleri değiştirip yeniden deneyebilirsiniz.', columns: 3
})
defineEmits<{ retry: [] }>()
const favorites = useFavoritesStore()
const catalog = useCatalogStore()
const ui = useUiStore()
const { addToCart, toggleFavorite } = useCartActions()
const hydrated = useHydrated()
</script>

<template>
  <div>
    <div v-if="loading" class="pg-grid" :style="{ '--cols': columns }">
      <div v-for="i in 6" :key="i" class="pg-sk">
        <BaseSkeleton height="180px" radius="0" />
        <div class="pg-sk__body"><BaseSkeleton width="40%" /><BaseSkeleton height="20px" /><BaseSkeleton width="70%" /><BaseSkeleton width="50%" height="24px" /></div>
      </div>
    </div>
    <ErrorState v-else-if="error" :message="error" @retry="$emit('retry')" />
    <EmptyState v-else-if="!products.length" :title="emptyTitle" :text="emptyText"><slot name="empty" /></EmptyState>
    <div v-else class="pg-grid" :style="{ '--cols': columns }">
      <ProductCard
        v-for="p in products"
        :key="p.id"
        :product="p"
        :brand-name="catalog.brandBySlug(p.brandSlug)?.name ? `${catalog.brandBySlug(p.brandSlug)?.name} · ${p.subtitle.split(' · ').slice(1).join(' · ') || p.city}` : ''"
        :favorite="hydrated && favorites.isFavorite(p.id)"
        @favorite="toggleFavorite(p)"
        @quick-view="ui.openQuickView(p.id)"
        @add="addToCart(p)"
      />
    </div>
  </div>
</template>

<style scoped>
.pg-grid { display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); gap: 18px; }
.pg-sk { border: 1px solid var(--c-border); border-radius: var(--radius); overflow: hidden; }
.pg-sk__body { padding: 14px; display: flex; flex-direction: column; gap: 10px; }
@media (max-width: 1199px) { .pg-grid { grid-template-columns: repeat(min(var(--cols), 3), minmax(0, 1fr)); } }
@media (max-width: 991px) { .pg-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 575px) { .pg-grid { grid-template-columns: 1fr; } }
</style>
