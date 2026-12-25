<script setup lang="ts">
// MOLEKÜL: Sayfa yolu (Ana sayfa › Kategori › Ürün).
import type { NavItem } from '~/types'

defineProps<{ items: NavItem[] }>()
</script>

<template>
  <nav class="bc" aria-label="Sayfa yolu">
    <ol>
      <li><NuxtLink to="/">Ana sayfa</NuxtLink></li>
      <li v-for="(item, i) in items" :key="item.to">
        <BaseIcon name="chevronRight" :size="16" />
        <NuxtLink v-if="i < items.length - 1" :to="item.to">{{ item.label }}</NuxtLink>
        <span v-else aria-current="page">{{ item.label }}</span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.bc ol { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; font-size: 13px; color: var(--c-text-soft); }
.bc li { display: inline-flex; align-items: center; gap: 4px; }
.bc a:hover { color: var(--c-purple); text-decoration: underline; }
.bc span { color: var(--c-text); font-weight: 600; }
</style>
