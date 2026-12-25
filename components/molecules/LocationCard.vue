<script setup lang="ts">
// MOLEKÜL: Popüler lokasyon kartı. Şehir fotoğrafı ve altında Uçak · Otobüs · Otel · Araç kısayolları.
import type { RouteLocationRaw } from 'vue-router'

defineProps<{ city: string; image?: string; photo: number; links: Array<{ label: string; to: RouteLocationRaw }> }>()
</script>

<template>
  <article class="lc">
    <NuxtLink :to="links[0]?.to ?? '/'" class="lc__img">
      <img v-if="image" :src="image" :alt="city" loading="lazy" />
      <BaseImage v-else :photo="photo" :alt="city" :width="700" ratio="16 / 10" fallback-icon="pin" />
      <strong>{{ city }}</strong>
    </NuxtLink>
    <nav class="lc__links" :aria-label="`${city} kısayolları`">
      <template v-for="(l, i) in links" :key="l.label">
        <span v-if="i > 0" class="lc__dot" aria-hidden="true" />
        <NuxtLink :to="l.to">{{ l.label }}</NuxtLink>
      </template>
    </nav>
  </article>
</template>

<style scoped>
/* turna.com: 1px çerçeveli kart, 240px yüksek fotoğraf (alta doğru koyulaşan degrade, 20px şehir adı),
   altında 16px/20px boşluklu beyaz şerit: Uçak • Otobüs • Otel • Araç */
.lc { display: flex; flex-direction: column; border: 1px solid var(--c-border); border-radius: 10px; overflow: hidden; background: #fff; }
.lc__img { position: relative; display: block; height: 240px; overflow: hidden; }
.lc__img > img { width: 100%; height: 100%; object-fit: cover; }
.lc__img :deep(.img) { height: 100%; aspect-ratio: auto !important; }
.lc__img::after { content: ''; position: absolute; inset: 0; background: linear-gradient(rgba(0, 0, 55, 0), rgba(0, 0, 55, 0.5) 75%, rgb(0, 0, 55)); }
.lc__img strong { position: absolute; left: 20px; bottom: 15px; z-index: 1; color: #fff; font-size: 20px; line-height: 28px; font-weight: 600; }
.lc__img :deep(img) { transition: transform 0.4s; }
.lc__img:hover :deep(img) { transform: scale(1.04); }
.lc__links { display: flex; justify-content: space-between; align-items: center; padding: 18px 20px 17px; font-size: 16px; line-height: 21px; font-weight: 600; }
.lc__links a { color: var(--c-text); }
.lc__links a:hover { color: var(--c-primary); }
.lc__dot { width: 4px; height: 4px; border-radius: 50%; background: var(--c-text-soft); }
@media (max-width: 767px) { .lc__img { height: 200px; } .lc__links { font-size: 14px; } }
</style>
