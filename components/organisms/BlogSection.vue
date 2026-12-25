<script setup lang="ts">
// ORGANİZMA: "Blog Yazıları". API'den gelen son üç yazının kartları.
import type { BlogPost } from '~/types'

defineProps<{ posts: Array<Omit<BlogPost, 'body'>> }>()
</script>

<template>
  <section>
    <SectionHeader title="Blog Yazıları" subtitle="Seyahatinize dair öneriler ve çok daha fazlası için blog yazılarımızı inceleyebilirsiniz." link-text="Tümünü gör" to="/blog" />
    <div class="bs"><BlogCard v-for="p in posts" :key="p.slug" :post="p" /></div>
    <!-- turna.com: kartların altında tek sayfalık karusel göstergesi -->
    <div class="bs__dots" aria-hidden="true"><span /></div>
  </section>
</template>

<style scoped>
.bs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.bs__dots { display: flex; justify-content: center; margin-top: 40px; }
.bs__dots span { width: 32px; height: 12px; border-radius: 999px; background: var(--c-primary); }
@media (max-width: 1023px) { .bs { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 767px) {
  .bs__dots { display: none; }
  .bs {
    display: flex;
    gap: 12px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: 16px;
    scrollbar-width: none;
    margin-inline: -16px;
    padding-inline: 16px;
  }
  .bs::-webkit-scrollbar { display: none; }
  .bs > * { flex: 0 0 80%; min-width: 0; scroll-snap-align: start; }
}
</style>
