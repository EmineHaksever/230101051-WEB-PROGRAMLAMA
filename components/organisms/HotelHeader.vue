<script setup lang="ts">
// ORGANİZMA: Otel detay üst satırı (otel adı, yıldız sayısı, konum + şehirdeki oteller bağlantısı, favori, paylaş ve rezervasyon düğmesi).
import type { Brand, Product } from '~/types'

const props = defineProps<{ product: Product; brand?: Brand }>()
const favorites = useFavoritesStore()
const { toggleFavorite } = useCartActions()
const toast = useToast()

const locationText = computed(() => {
  const first = props.product.subtitle.split(' · ')[0]?.trim()
  if (first && first.toLowerCase().includes(props.product.city.toLowerCase())) return first
  return props.product.city
})

const stars = computed(() => hotelStars(props.product))
const cityPath = computed(() => '/otel/' + slugify(props.product.city))

function scrollToRooms(): void {
  const el = document.getElementById('odalar')
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

async function shareHotel(): Promise<void> {
  if (!import.meta.client) return
  const url = window.location.href
  const nav = window.navigator
  if (typeof nav.share === 'function') {
    try {
      await nav.share({ title: props.product.title, text: `${props.product.title} – ${locationText.value}`, url })
      return
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return
    }
  }
  try {
    await nav.clipboard.writeText(url)
    toast.success('Otel bağlantısı kopyalandı.')
  } catch {
    toast.info('Bağlantı kopyalanamadı, adres çubuğundan paylaşabilirsiniz.')
  }
}
</script>

<template>
  <header class="hh">
    <div class="hh__left">
      <div class="hh__title-row">
        <h1>{{ product.title }}</h1>
        <span class="hh__stars" role="img" :aria-label="`${stars} yıldızlı tesis`">
          <BaseIcon v-for="i in stars" :key="i" name="star" :size="18" />
        </span>
      </div>
      <div class="hh__meta">
        <span class="hh__loc">
          <BaseIcon name="pin" :size="18" />
          <span>{{ locationText }}</span>
        </span>
        <NuxtLink :to="cityPath" class="hh__map">{{ product.city }} otelleri</NuxtLink>
        <template v-if="brand">
          <span class="hh__sep" aria-hidden="true">·</span>
          <NuxtLink :to="`/marka/${brand.slug}`" class="hh__brand">{{ brand.name }}</NuxtLink>
        </template>
      </div>
    </div>

    <div class="hh__actions">
      <ClientOnly>
        <button
          type="button"
          class="hh__icon"
          :class="{ 'hh__icon--fav': favorites.isFavorite(product.id) }"
          :aria-pressed="favorites.isFavorite(product.id)"
          aria-label="Favorilere ekle"
          @click="toggleFavorite(product)"
        >
          <BaseIcon :name="favorites.isFavorite(product.id) ? 'heart' : 'heartOutline'" :size="22" />
        </button>
        <template #fallback>
          <button type="button" class="hh__icon" aria-label="Favorilere ekle" disabled>
            <BaseIcon name="heartOutline" :size="22" />
          </button>
        </template>
      </ClientOnly>
      <button type="button" class="hh__icon" aria-label="Oteli paylaş" @click="shareHotel">
        <BaseIcon name="send" :size="20" />
      </button>
      <BaseButton variant="primary" size="md" class="hh__cta" @click="scrollToRooms">Rezervasyon Yap</BaseButton>
    </div>
  </header>
</template>

<style scoped>
.hh { display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; margin-top: 16px; }
.hh__left { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.hh__title-row { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; min-height: 34px; }
.hh__title-row h1 { font-size: 28px; line-height: 34px; font-weight: 600; color: var(--c-text); }
.hh__stars { display: inline-flex; align-items: center; gap: 2px; color: var(--c-warning); flex-shrink: 0; }
.hh__meta { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 10px; font-size: 14px; line-height: 20px; color: var(--c-text-soft); }
.hh__loc { display: inline-flex; align-items: center; gap: 4px; }
.hh__loc .icon { color: var(--c-purple); }
.hh__map { color: var(--c-text); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
.hh__map:hover { color: var(--c-primary); }
.hh__sep { color: var(--c-text-muted); }
.hh__brand { color: var(--c-text-soft); font-weight: 500; }
.hh__brand:hover { color: var(--c-purple); }
.hh__actions { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.hh__icon { width: 40px; height: 40px; border-radius: 10px; border: 1.5px solid var(--c-border); background: #fff; color: var(--c-text-soft); display: grid; place-items: center; transition: border-color 0.15s, color 0.15s, background 0.15s; }
.hh__icon:hover { border-color: var(--c-primary); color: var(--c-primary); background: var(--c-primary-light); }
.hh__icon--fav { color: var(--c-danger); border-color: var(--c-danger); background: var(--c-danger-light); }
.hh__icon--fav:hover { color: var(--c-danger); border-color: var(--c-danger); background: var(--c-danger-light); }
.hh__cta { height: 40px; padding: 0 20px; border-radius: 10px; background: #01007f; font-size: 14px; font-weight: 600; }
@media (max-width: 767px) {
  .hh { flex-direction: column; gap: 14px; }
  .hh__title-row h1 { font-size: 22px; line-height: 28px; }
  .hh__actions { width: 100%; }
  .hh__cta { flex: 1; }
}
</style>
