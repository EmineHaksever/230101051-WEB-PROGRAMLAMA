<script setup lang="ts">
// ORGANİZMA: Hızlı bakış penceresi. Ürünü API'den çeker, seçenek seçtirip sepete ekler.
import type { Product } from '~/types'

const ui = useUiStore()
const open = computed(() => ui.modal === 'quickView')
useScrollLock(open)
const product = ref<Product | null>(null)
const loading = ref(false)
const error = ref('')
const variantId = ref('')
const { addToCart } = useCartActions()

async function load(id: string): Promise<void> {
  loading.value = true
  error.value = ''
  product.value = null
  try {
    product.value = await apiFetch<Product>(`/products/${id}`)
    variantId.value = product.value.variants[0]?.id ?? ''
  } catch (err) {
    error.value = apiErrorMessage(err)
  } finally {
    loading.value = false
  }
}
watch(() => [open.value, ui.quickViewProductId] as const, ([o, id]) => { if (o && id) void load(id) })
const variant = computed(() => product.value?.variants.find((v) => v.id === variantId.value))
async function add(): Promise<void> {
  if (!product.value) return
  await addToCart(product.value, variant.value)
}
</script>

<template>
  <ModalShell :open="open" title="Hızlı bakış" width="820px" @close="ui.closeModal()">
    <div v-if="loading" class="qv"><BaseSkeleton height="260px" /><div class="qv__info"><BaseSkeleton v-for="i in 5" :key="i" /></div></div>
    <ErrorState v-else-if="error" :message="error" @retry="load(ui.quickViewProductId)" />
    <div v-else-if="product" class="qv">
      <BaseImage :photo="product.photos[0]" :alt="product.title" :width="700" ratio="4 / 3" class="qv__img" :fallback-icon="productTypeIcons[product.type]" />
      <div class="qv__info">
        <BaseBadge tone="purple">{{ productTypeLabels[product.type] }}</BaseBadge>
        <h3>{{ product.title }}</h3>
        <p class="muted">{{ product.subtitle }}</p>
        <span class="qv__rating"><BaseRating :value="product.rating" /> {{ product.rating.toFixed(1) }} ({{ product.reviewCount }})</span>
        <div class="qv__variants">
          <BaseRadio v-for="v in product.variants" :key="v.id" v-model="variantId" :value="v.id" name="qv-variant">{{ v.name }} · {{ formatPrice(v.price) }}</BaseRadio>
        </div>
        <BasePrice :value="variant?.price ?? product.price" :unit="product.unit" size="lg" />
        <div class="qv__btns">
          <BaseButton icon="cart" @click="add">Sepete ekle</BaseButton>
          <BaseButton :to="`/urun/${product.id}`" variant="outline" @click="ui.closeModal()">Ayrıntılar</BaseButton>
        </div>
      </div>
    </div>
  </ModalShell>
</template>

<style scoped>
.qv { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
.qv__img { border-radius: var(--radius); overflow: hidden; }
.qv__info { display: flex; flex-direction: column; gap: 10px; align-items: flex-start; }
.qv__info h3 { font-size: 20px; }
.qv__rating { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; }
.qv__variants { display: flex; flex-direction: column; gap: 8px; }
.qv__btns { display: flex; gap: 8px; flex-wrap: wrap; }
@media (max-width: 767px) { .qv { grid-template-columns: 1fr; } }
</style>
