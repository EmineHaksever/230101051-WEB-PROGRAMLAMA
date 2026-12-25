<script setup lang="ts">
// SAYFA: Yorumlarım (CSR). Üyenin ürün sayfalarında yazdığı yorumlar (Firestore reviews koleksiyonu); silinebilir.
import type { Review } from '~/types'

useSeoMeta({ title: 'Yorumlarım', robots: 'noindex' })
const account = useAccountStore()
const toast = useToast()
const failure = ref('')
const loaded = ref(false)
async function load(): Promise<void> {
  failure.value = ''
  try {
    await account.loadReviews()
  } catch (err) {
    failure.value = authErrorMessageOf(err)
  } finally {
    loaded.value = true
  }
}
onMounted(load)
const sorted = computed(() => [...account.reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
async function remove(r: Review): Promise<void> {
  try {
    await account.deleteReview(r.id)
    toast.info('Yorumunuz silindi.')
  } catch (err) {
    toast.error(authErrorMessageOf(err))
  }
}
</script>

<template>
  <div>
    <header class="acc__head acc__head--row">
      <div>
        <h1>Yorumlarım</h1>
        <p class="muted">Ürün sayfalarında paylaştığınız değerlendirmeler.</p>
      </div>
    </header>
    <div class="acc__card">
    <div v-if="!loaded" class="acc__list"><BaseSkeleton v-for="i in 2" :key="i" height="120px" /></div>
    <ErrorState v-else-if="failure" :message="failure" @retry="load" />
    <EmptyState v-else-if="!sorted.length" icon="comment" title="Henüz yorum yazmadınız" text="Konakladığınız otel ya da seyahatiniz hakkındaki görüşleriniz diğer gezginlere yol gösterir." action-label="Otellere göz at" action-to="/kategori/otel" />
    <div v-else class="acc__list">
      <div v-for="r in sorted" :key="r.id" class="yr">
        <ReviewItem :review="r" removable show-product @remove="remove(r)" />
        <NuxtLink :to="`/urun/${r.productId}`" class="yr__link">Ürüne git<BaseIcon name="chevronRight" :size="16" /></NuxtLink>
      </div>
    </div>
    </div>
  </div>
</template>

<style scoped>
.yr { border: 1px solid var(--c-border); border-radius: var(--radius); padding: 4px 16px 12px; }
.yr__link { display: inline-flex; align-items: center; gap: 2px; font-size: 14px; font-weight: 600; color: var(--c-primary); text-decoration: none; }
</style>
