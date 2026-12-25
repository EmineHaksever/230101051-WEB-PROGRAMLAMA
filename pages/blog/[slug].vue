<script setup lang="ts">
// SAYFA: Blog yazısı (SSR, dinamik rota). Yazı bulunamazsa 404; altta diğer yazılar listelenir.
import type { BlogPost } from '~/types'

const route = useRoute()
const slug = computed(() => String(route.params.slug))
const { data: post, pending, error, refresh } = await useApiData<BlogPost>(() => `blog-${slug.value}`, () => `/blog/${slug.value}`)
if (error.value?.statusCode === 404) throw createError({ statusCode: 404, statusMessage: 'Yazı bulunamadı', fatal: true })
const { data: all } = await useApiData<Omit<BlogPost, 'body'>[]>('blog-list', '/blog')
const others = computed(() => (all.value ?? []).filter((p) => p.slug !== slug.value).slice(0, 3))
useSeoPage({ title: () => post.value?.title ?? 'Blog', description: () => post.value?.excerpt ?? '', photo: () => post.value?.photo })
</script>

<template>
  <div v-if="error" class="container section">
    <ErrorState :message="apiErrorMessage(error)" @retry="refresh()" />
  </div>
  <div v-else-if="pending && !post" class="container bp bp__skel">
    <BaseSkeleton width="180px" height="14px" />
    <BaseSkeleton width="80%" height="36px" />
    <BaseSkeleton width="240px" height="14px" />
    <BaseSkeleton height="320px" radius="14px" />
    <BaseSkeleton v-for="i in 5" :key="i" height="16px" :width="i === 5 ? '60%' : '100%'" />
  </div>
  <div v-else-if="post">
    <div class="container bp">
      <BreadcrumbTrail :items="[{ label: 'Blog', to: '/blog' }, { label: post.title, to: `/blog/${post.slug}` }]" />
      <span class="bp__tag">{{ post.tag }} · {{ post.minutes }} dk okuma</span>
      <h1>{{ post.title }}</h1>
      <p class="bp__meta"><strong>{{ post.author }}</strong> · {{ formatDate(post.date) }}</p>
      <BaseImage :photo="post.photo" :alt="post.title" :width="1200" ratio="21 / 9" class="bp__img" eager />
      <article class="bp__body">
        <p class="bp__lead">{{ post.excerpt }}</p>
        <p v-for="(b, i) in post.body" :key="i">{{ b }}</p>
      </article>
    </div>
    <section v-if="others.length" class="bp__more">
      <div class="container">
        <SectionHeader title="Diğer Yazılar" link-text="Tüm yazılar" to="/blog" />
        <div class="bp__grid"><BlogCard v-for="p in others" :key="p.slug" :post="p" /></div>
      </div>
    </section>
  </div>
  <div v-else class="container section">
    <EmptyState icon="comment" title="Yazı bulunamadı" action-label="Tüm yazılar" action-to="/blog" />
  </div>
</template>

<style scoped>
.bp { max-width: 860px; padding-top: 24px; padding-bottom: 48px; }
.bp__skel { display: flex; flex-direction: column; gap: 16px; }
.bp__tag { display: block; margin-top: 18px; font-size: 13px; color: var(--c-primary); font-weight: 600; }
.bp h1 { font-size: 30px; font-weight: 600; line-height: 1.25; margin-top: 6px; }
.bp__meta { color: #6b6b80; font-size: 13.5px; margin-top: 8px; }
.bp__img { margin-top: 22px; border-radius: 14px; overflow: hidden; }
.bp__body { margin-top: 26px; display: flex; flex-direction: column; gap: 14px; font-size: 15.5px; line-height: 1.75; color: #34344a; }
.bp__lead { font-size: 17px; font-weight: 500; color: var(--c-text); }
.bp__more { background: #f2f2f7; padding: 44px 0 52px; }
.bp__grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
@media (max-width: 991px) { .bp__grid { grid-template-columns: 1fr; } }
</style>
