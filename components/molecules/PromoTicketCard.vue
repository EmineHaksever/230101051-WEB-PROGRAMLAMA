<script setup lang="ts">
// MOLEKÜL: Hesabım > Özel Kampanyalar kartı (turna.com düzeni). Solda ikonlu koçan, kesikli çizgi ve üst/alt çentik;
// sağda indirim tutarı, açıklama, son kullanma tarihi, "Detaylar" bağlantısı ve mor "Uygula" düğmesi.
import type { IconName } from '~/utils/icons'

defineProps<{ icon: IconName; amount: string; text: string; until: string; to: string; busy?: boolean }>()
defineEmits<{ apply: [] }>()
</script>

<template>
  <article class="pt">
    <span class="pt__stub"><BaseIcon :name="icon" :size="20" /></span>
    <div class="pt__body">
      <h2>{{ amount }}</h2>
      <p class="pt__text">{{ text }}</p>
      <p class="pt__until">Son Kullanma Tarihi: {{ until }}</p>
      <div class="pt__foot">
        <NuxtLink :to="to" :aria-label="`${text}, detaylar`">Detaylar</NuxtLink>
        <button type="button" :disabled="busy" :aria-label="`${text}, uygula`" @click="$emit('apply')">Uygula</button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.pt { position: relative; display: grid; grid-template-columns: 44px minmax(0, 1fr); min-height: 190px; background: #fff; border: 1px solid var(--c-border); border-radius: 10px; }
/* Çentikler: sayfa zemini renginde yarım daireler, kartın kenar çizgisini örter */
.pt::before, .pt::after { content: ''; position: absolute; left: 44px; width: 18px; height: 10px; transform: translateX(-50%); background: var(--c-bg-soft); border: 1px solid var(--c-border); }
.pt::before { top: -1px; border-top: 0; border-radius: 0 0 9px 9px; }
.pt::after { bottom: -1px; border-bottom: 0; border-radius: 9px 9px 0 0; }
.pt__stub { display: grid; place-items: center; margin-block: 14px; border-right: 1px dashed var(--c-border-strong); color: var(--c-purple); }
.pt__body { display: flex; flex-direction: column; padding: 28px 16px 24px 14px; min-width: 0; }
.pt__body h2 { font-size: 18px; line-height: 26px; font-weight: 600; }
.pt__text { font-size: 15px; line-height: 22px; font-weight: 500; }
.pt__until { margin-top: 4px; font-size: 13px; line-height: 20px; color: var(--c-text-soft); }
.pt__foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: auto; padding-top: 12px; }
.pt__foot a { padding: 10px 0; font-size: 14px; font-weight: 500; color: var(--c-purple); }
.pt__foot a:hover { text-decoration: underline; }
.pt__foot button { min-width: 78px; height: 40px; padding: 0 16px; border: 0; border-radius: 10px; background: var(--c-purple); color: #fff; font-size: 15px; font-weight: 600; }
.pt__foot button:hover { filter: brightness(0.92); }
.pt__foot button:disabled { opacity: 0.6; }
</style>
