<script setup lang="ts">
// MOLEKÜL: Tek bir değerlendirme (puan, başlık, metin, yazar, tarih). Silinebilir modda sil düğmesi çıkar.
import type { Review } from '~/types'

withDefaults(defineProps<{ review: Review; removable?: boolean; showProduct?: boolean }>(), { removable: false, showProduct: false })
defineEmits<{ remove: [] }>()
</script>

<template>
  <article class="rv">
    <header class="rv__head">
      <BaseAvatar :initials="review.author.split(' ').map((w) => w.charAt(0)).join('').slice(0, 2)" :size="38" />
      <div>
        <strong>{{ review.author }}</strong>
        <p class="muted">{{ formatDate(review.createdAt) }}</p>
      </div>
      <BaseRating :value="review.rating" class="rv__stars" />
    </header>
    <NuxtLink v-if="showProduct && review.productTitle" :to="`/urun/${review.productId}`" class="rv__product">{{ review.productTitle }}</NuxtLink>
    <h4>{{ review.title }}</h4>
    <p class="rv__text">{{ review.text }}</p>
    <button v-if="removable" type="button" class="rv__del" @click="$emit('remove')"><BaseIcon name="trash" :size="16" />Yorumu sil</button>
  </article>
</template>

<style scoped>
.rv { padding: 18px 0; border-bottom: 1px solid var(--c-border); display: flex; flex-direction: column; gap: 6px; }
.rv__head { display: flex; align-items: center; gap: 10px; }
.rv__head .muted { font-size: 12px; }
.rv__stars { margin-left: auto; }
.rv__product { color: var(--c-purple); font-weight: 600; font-size: 13px; }
.rv h4 { font-size: 15px; }
.rv__text { color: var(--c-text-soft); font-size: 14px; }
.rv__del { align-self: flex-start; display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; color: var(--c-danger); padding: 0; font-size: 13px; font-weight: 600; }
</style>
