<script setup lang="ts">
// MOLEKÜL: Blog yazısı kartı. Fotoğraf, başlık, kısa özet, yazar ve tarih.
import type { BlogPost } from '~/types'

defineProps<{ post: Omit<BlogPost, 'body'> }>()
</script>

<template>
  <NuxtLink :to="`/blog/${post.slug}`" class="bc">
    <BaseImage :photo="post.photo" :alt="post.title" :width="700" ratio="286 / 234" fallback-icon="comment" />
    <div class="bc__body">
      <h3>{{ post.title }}</h3>
      <p>{{ post.excerpt }}</p>
      <span class="bc__meta"><strong>{{ post.author }}</strong>{{ formatDate(post.date) }}</span>
    </div>
  </NuxtLink>
</template>

<style scoped>
/* turna.com: 1px çerçeve, 10px köşe, 234px görsel; başlık 18px tek satır, özet 14px iki satır, altta yazar ve tarih */
.bc { display: flex; flex-direction: column; border-radius: 10px; overflow: hidden; border: 1px solid var(--c-border); background: #fff; height: 100%; transition: box-shadow 0.15s; }
.bc:hover { box-shadow: var(--shadow); }
.bc__body { padding: 16px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
.bc h3 { font-size: 18px; line-height: 28px; font-weight: 600; color: var(--c-text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bc p { font-size: 14px; line-height: 20px; color: var(--c-text-soft); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.bc__meta { margin-top: auto; padding-top: 13px; display: flex; flex-direction: column; gap: 4px; font-size: 14px; line-height: 20px; color: var(--c-text); }
.bc__meta strong { font-size: 16px; line-height: 24px; color: var(--c-text); font-weight: 600; }
/* turna.com 1280px üstünde görsel sabit 239px yüksek */
@media (min-width: 1280px) { .bc :deep(.img) { aspect-ratio: auto !important; height: 239px; } .bc__meta { padding-top: 30px; } }
</style>
