<script setup lang="ts">
// ORGANİZMA: Bilgi sayfalarının (Hakkımızda, SSS, İletişim, yasal metinler) ortak çerçevesi:
// sayfa yolu, başlık, giriş metni, solda bilgi sayfaları menüsü, sağda içerik.
defineProps<{ title: string; lead?: string; path: string }>()
const pages = [
  { label: 'Hakkımızda', to: '/hakkimizda' },
  { label: 'Sıkça sorulan sorular', to: '/sss' },
  { label: 'İletişim', to: '/iletisim' },
  { label: 'Gizlilik politikası', to: '/gizlilik-politikasi' },
  { label: 'İade ve değişim koşulları', to: '/iade-ve-degisim-kosullari' },
  { label: 'Kullanım koşulları', to: '/kullanim-kosullari' }
]
</script>

<template>
  <div class="container section ips">
    <BreadcrumbTrail :items="[{ label: title, to: path }]" />
    <div class="ips__grid">
      <nav class="ips__nav" aria-label="Bilgi sayfaları">
        <NuxtLink v-for="p in pages" :key="p.to" :to="p.to" :class="{ on: p.to === path }">{{ p.label }}</NuxtLink>
      </nav>
      <article class="ips__body">
        <h1>{{ title }}</h1>
        <p v-if="lead" class="ips__lead">{{ lead }}</p>
        <slot />
      </article>
    </div>
  </div>
</template>

<style scoped>
.ips__grid { display: grid; grid-template-columns: 260px 1fr; gap: 28px; align-items: start; margin-top: 12px; }
.ips__nav { display: grid; border: 1px solid var(--c-border); border-radius: var(--radius); overflow: hidden; background: #fff; position: sticky; top: 90px; }
.ips__nav a { padding: 13px 16px; color: var(--c-text); text-decoration: none; border-bottom: 1px solid var(--c-border); font-size: 15px; }
.ips__nav a:last-child { border-bottom: 0; }
.ips__nav a.on, .ips__nav a:hover { color: var(--c-primary); background: var(--c-bg-soft); font-weight: 600; }
.ips__body { min-width: 0; background: #fff; border: 1px solid var(--c-border); border-radius: var(--radius); padding: 28px 32px; line-height: 1.7; }
.ips__body h1 { font-size: 30px; margin: 0 0 8px; line-height: 1.25; }
.ips__lead { font-size: 17px; color: var(--c-text-soft); margin: 0 0 20px; }
.ips__body :deep(h2) { font-size: 20px; margin: 26px 0 8px; }
.ips__body :deep(ul) { padding-left: 20px; }
@media (max-width: 991px) {
  .ips__grid { grid-template-columns: 1fr; gap: 14px; }
  .ips__nav { position: static; display: flex; overflow-x: auto; }
  .ips__nav a { white-space: nowrap; border-bottom: 0; border-right: 1px solid var(--c-border); }
  .ips__body { padding: 20px; }
}
</style>
