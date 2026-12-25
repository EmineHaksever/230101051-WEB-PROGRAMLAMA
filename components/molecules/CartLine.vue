<script setup lang="ts">
// MOLEKÜL: Sepet satırı (görsel, ürün, seçenek, adet, tutar, kaldır). compact: mini sepette küçük görünüm.
import type { CartItem } from '~/types'

const props = withDefaults(defineProps<{ item: CartItem; compact?: boolean; readonly?: boolean }>(), { compact: false, readonly: false })
const emit = defineEmits<{ quantity: [qty: number]; remove: [] }>()
const qty = computed({ get: () => props.item.quantity, set: (v: number) => emit('quantity', v) })
</script>

<template>
  <div class="cl" :class="{ 'cl--compact': compact }">
    <NuxtLink :to="`/urun/${item.productId}`" class="cl__img"><BaseImage :photo="item.photo" :alt="item.title" :width="240" ratio="1 / 1" :fallback-icon="productTypeIcons[item.type]" /></NuxtLink>
    <div class="cl__info">
      <NuxtLink :to="`/urun/${item.productId}`" class="cl__title">{{ item.title }}</NuxtLink>
      <p class="muted">{{ item.subtitle }}</p>
      <BaseBadge tone="neutral">{{ item.variantName }}</BaseBadge>
      <div class="cl__row">
        <QuantitySelector v-if="!readonly" v-model="qty" :label="`${item.unit} sayısı`" />
        <span v-else class="muted">{{ item.quantity }} {{ item.unit }}</span>
        <BasePrice :value="item.unitPrice * item.quantity" size="sm" />
      </div>
    </div>
    <button v-if="!readonly" type="button" class="cl__del" :aria-label="`${item.title} ürününü sepetten çıkar`" @click="$emit('remove')"><BaseIcon name="trash" :size="20" /></button>
  </div>
</template>

<style scoped>
.cl { position: relative; display: grid; grid-template-columns: 110px 1fr auto; gap: 14px; padding: 16px 0; border-bottom: 1px solid var(--c-border); }
.cl--compact { grid-template-columns: 72px 1fr auto; gap: 10px; padding: 12px 0; }
.cl__img { border-radius: var(--radius-sm); overflow: hidden; align-self: start; }
.cl__info { display: flex; flex-direction: column; gap: 4px; align-items: flex-start; min-width: 0; }
.cl__info .muted { font-size: 13px; }
.cl__title { font-weight: 700; line-height: 1.3; }
.cl--compact .cl__title { font-size: 14px; }
.cl__row { display: flex; justify-content: space-between; align-items: center; gap: 10px; width: 100%; margin-top: 6px; flex-wrap: wrap; }
.cl__del { border: 0; background: none; color: var(--c-text-muted); align-self: start; padding: 4px; }
.cl__del:hover { color: var(--c-danger); }
</style>
