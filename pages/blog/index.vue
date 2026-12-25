<script setup lang="ts">
// SAYFA: Blog listesi (SSR). Yazılar API'den tarih sırasıyla gelir; üstte etiket filtresi vardır.
import type { BlogPost } from '~/types'

const { data: posts, pending, error, refresh } = await useApiData<Omit<BlogPost, 'body'>[]>('blog-list', '/blog')
const tag = ref('Tümü')
const tags = computed(() => ['Tümü', ...new Set((posts.value ?? []).map((p) => p.tag))])
const shown = computed(() => (posts.value ?? []).filter((p) => tag.value === 'Tümü' || p.tag === tag.value))
useSeoPage({ title: 'Blog', description: 'Seyahat önerileri, rota fikirleri ve ucuz bilet taktikleri.' })
</script>

<template>
  <div>
    <section class="bl__band">
      <div class="container">
        <BreadcrumbTrail :items="[{ label: 'Blog', to: '/blog' }]" />
        <h1>Blog Yazıları</h1>
        <p>Seyahatinize dair öneriler ve çok daha fazlası</p>
      </div>
    </section>
    <div class="container section">
      <ErrorState v-if="error" :message="apiErrorMessage(error)" @retry="refresh()" />
      <div v-else-if="pending && !posts" class="bl__grid">
        <div v-for="i in 6" :key="i" class="bl__skel">
          <BaseSkeleton height="200px" radius="0" />
          <div class="bl__skelbody">
            <BaseSkeleton height="20px" width="75%" />
            <BaseSkeleton height="14px" />
            <BaseSkeleton height="14px" width="55%" />
          </div>
        </div>
      </div>
      <template v-else>
        <div class="bl__tags">
          <button v-for="t in tags" :key="t" type="button" :class="{ on: t === tag }" @click="tag = t">{{ t }}</button>
        </div>
        <EmptyState v-if="!shown.length" icon="comment" title="Henüz blog yazısı yok" text="Yeni yazılar eklendiğinde burada listelenecek." />
        <div v-else class="bl__grid"><BlogCard v-for="p in shown" :key="p.slug" :post="p" /></div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.bl__band { background: #f2f2f7; padding: 24px 0 32px; }
.bl__band h1 { font-size: 26px; font-weight: 600; margin-top: 16px; }
.bl__band p { color: #6b6b80; font-size: 14px; margin-top: 4px; }
.bl__tags { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 24px; }
.bl__tags button { border: 1px solid #dcdce6; background: #fff; border-radius: 999px; padding: 7px 16px; font-size: 13.5px; }
.bl__tags button.on { background: var(--c-primary); border-color: var(--c-primary); color: #fff; }
.bl__grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.bl__skel { border: 1px solid var(--c-border); border-radius: 10px; overflow: hidden; background: #fff; }
.bl__skelbody { padding: 16px; display: flex; flex-direction: column; gap: 10px; }
@media (max-width: 991px) { .bl__grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 575px) { .bl__grid { grid-template-columns: 1fr; } }
</style>
