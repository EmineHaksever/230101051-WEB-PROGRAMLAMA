<script setup lang="ts">
// MOLEKÜL: Tutar özetinde tek satır (Ara toplam, İndirim, Hizmet bedeli, Toplam).
withDefaults(defineProps<{ label: string; value: number; tone?: 'normal' | 'discount' | 'total' }>(), { tone: 'normal' })
</script>

<template>
  <div class="sr" :class="`sr--${tone}`"><span>{{ label }}</span><span>{{ tone === 'discount' ? '−' : '' }}{{ formatPrice(value) }}</span></div>
</template>

<style scoped>
.sr { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; color: var(--c-text-soft); }
.sr--discount { color: var(--c-success); }
.sr--total { border-top: 1px solid var(--c-border); margin-top: 6px; padding-top: 12px; font-size: 18px; font-weight: 700; color: var(--c-text); }
</style>
