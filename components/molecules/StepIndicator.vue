<script setup lang="ts">
// MOLEKÜL: Rezervasyon adımları (turna.com: "Uçuş Seçimi ✓ — Yolcu Bilgileri — Ödeme"). Biten adım mor tik,
// bulunulan adım mor halka, sonrakiler gri. Biten adımlar bağlantıdır. Yalnızca prop.
import type { StepItem } from '~/types'

defineProps<{ steps: StepItem[]; current: number }>()
</script>

<template>
  <ol class="steps">
    <li v-for="(s, i) in steps" :key="s.to" :class="{ 'steps--done': i < current, 'steps--on': i === current }" :aria-current="i === current ? 'step' : undefined">
      <!-- Mobilde yalnızca bulunulan adımın adı yazar; biten adımın noktası da bağlantıdır -->
      <NuxtLink v-if="i < current" :to="s.to" class="steps__link" :aria-label="s.label"><span class="steps__dot"><BaseIcon name="check" :size="14" /></span><span class="steps__label">{{ s.label }}</span></NuxtLink>
      <template v-else><span class="steps__dot" /><span class="steps__label">{{ s.label }}</span></template>
    </li>
  </ol>
</template>

<style scoped>
.steps { display: flex; align-items: center; gap: 12px; }
.steps li { display: flex; align-items: center; gap: 8px; font-size: 14px; line-height: 20px; color: var(--c-text-soft); white-space: nowrap; }
.steps li:not(:last-child)::after { content: ''; width: 40px; height: 1px; background: var(--c-border-strong); margin-left: 4px; }
.steps__dot { width: 20px; height: 20px; border-radius: 50%; border: 1.5px solid var(--c-border-strong); display: grid; place-items: center; background: #fff; flex-shrink: 0; }
.steps--on { color: var(--c-text) !important; font-weight: 600; }
.steps--on .steps__dot { border: 6px solid var(--c-purple); }
.steps--done { color: var(--c-text) !important; }
.steps--done .steps__dot { border-color: var(--c-purple); background: var(--c-purple); color: #fff; }
.steps--done:not(:last-child)::after { background: var(--c-purple) !important; }
.steps__link { display: flex; align-items: center; gap: 8px; color: inherit; }
.steps__link:hover .steps__label { text-decoration: underline; }
@media (max-width: 767px) {
  .steps { gap: 6px; }
  .steps li:not(:last-child)::after { width: 14px; }
  .steps li:not(.steps--on) .steps__label { display: none; }
}
</style>
