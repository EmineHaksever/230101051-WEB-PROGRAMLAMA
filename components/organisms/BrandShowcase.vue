<script setup lang="ts">
import type { Brand } from '~/types'

defineProps<{ title: string; brands: Brand[]; moreTo?: string }>()

</script>

<template>
  <section v-if="brands.length">
    <SectionHeader :title="title" :to="moreTo" />
    <div class="brands">
      <NuxtLink v-for="brand in brands" :key="brand.slug" :to="'/marka/' + brand.slug">
        <span class="box">
          <span class="logo"><BaseBrandLogo :slug="brand.slug"><strong :style="{ color: brand.color }">{{ brand.code }}</strong></BaseBrandLogo></span>
        </span>
        {{ brand.name }}
      </NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.brands { display: flex; gap: 24px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
.brands a { flex: 0 0 230px; scroll-snap-align: start; text-align: center; font-size: 16px; line-height: 24px; font-weight: 500; color: #1d1e20; }
.box { display: grid; place-items: center; height: 134px; margin-bottom: 12px; background: #f5f5f9; border: 1px solid #e1e1ef; border-radius: 10px; }
.logo { width: 110px; height: 52px; display: grid; place-items: center; }
.brands a:hover .box { border-color: #01007f; }
</style>
