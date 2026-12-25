<script setup lang="ts">
// ORGANİZMA: Sol ikon şeridi (turna.com'da Kart Puan, Kampanyalar, Yardım ve SSS sayfalarında). Header'ın altında
// 72px genişliğinde hep açık durur, yalnızca ikonlar görünür; üzerine gelince 0,5 sn'de 244px'e genişleyip yazılar çıkar
// (içeriğin üstüne açılır, sayfayı itmez). Yalnızca masaüstünde (>= 768px).
import type { ProductType } from '~/types'
import type { IconName } from '~/utils/icons'

interface Item { label: string; to: string; icon: IconName }
const types: ProductType[] = ['flight', 'hotel', 'bus', 'car', 'ferry']
const groups: Item[][] = [
  [...types.map((t) => ({ label: productTypeLabels[t], to: productLandingPaths[t], icon: productTypeIcons[t] })), { label: 'eSIM', to: '/esim', icon: 'sim' }],
  [{ label: 'Kampanyalar', to: '/kampanyalar', icon: 'tagFilled' }, { label: 'Mobil Uygulama', to: '/#uygulama', icon: 'phoneMobile' }]
]
</script>

<template>
  <nav class="sr" aria-label="Kısayol menüsü">
    <div v-for="(g, i) in groups" :key="i" class="sr__group">
      <NuxtLink v-for="l in g" :key="l.label" :to="l.to" class="sr__item" :title="l.label">
        <span class="sr__ico"><BaseIcon :name="l.icon" :size="24" /></span><span class="sr__lbl">{{ l.label }}</span>
      </NuxtLink>
    </div>
  </nav>
</template>

<style scoped>
/* sticky: üstte demo bandı varken şerit header'ın altına girmez. Eksi alt boşluk sayesinde akışta yer kaplamaz. */
.sr { --sr-h: calc(100vh - var(--header-h)); position: sticky; top: var(--header-h); z-index: 40; flex-shrink: 0; height: var(--sr-h); margin-bottom: calc(-1 * var(--sr-h)); width: 72px; overflow: hidden; background: #fff; border-top: 1px solid var(--c-border); border-right: 1px solid var(--c-border); padding: 24px 12px; display: flex; flex-direction: column; gap: 16px; transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1); }
.sr:hover, .sr:focus-within { width: 244px; }
.sr__group { display: flex; flex-direction: column; gap: 8px; }
.sr__group:not(:last-child) { padding-bottom: 16px; border-bottom: 1px solid var(--c-border); }
.sr__item { display: flex; align-items: center; gap: 16px; width: 219px; min-height: 51px; padding: 12px 8px; border-radius: 10px; font-size: 16px; line-height: 24px; font-weight: 500; color: var(--c-text); white-space: nowrap; transition: background 0.15s; }
.sr:not(:hover):not(:focus-within) .sr__item { width: 47px; }
.sr__item { overflow: hidden; }
.sr__lbl { opacity: 1; transition: opacity 0.3s; }
.sr:not(:hover):not(:focus-within) .sr__lbl { opacity: 0; }
.sr__item:hover { background: #f2f2f9; }
.sr__ico { width: 30px; height: 27px; flex-shrink: 0; display: grid; place-items: center; }
@media (max-width: 767px) { .sr { display: none; } }
</style>
