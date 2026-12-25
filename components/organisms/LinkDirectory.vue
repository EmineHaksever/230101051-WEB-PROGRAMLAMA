<script setup lang="ts">
const props = defineProps<{
  title: string
  tabs: { label: string; links: { label: string; to: string; route?: import('~/types').PopularRoute }[] }[]
}>()
const active = ref(0)
const expanded = ref(false)
const links = computed(() => props.tabs[active.value]?.links ?? [])
</script>

<template>
  <section v-if="tabs.length">
    <SectionHeader :title="title" />
    <VerticalTabsBar v-if="tabs.length > 1" :labels="tabs.map(tab => tab.label)" :active="active"
      @select="active = $event; expanded = false" />
    <p v-if="!links.length">Bu grupta henüz sefer bulunmuyor.</p>
    <div v-else class="links">
      <NuxtLink v-for="link in expanded ? links : links.slice(0, 12)" :key="link.to" :to="link.to">
        <template v-if="link.route">
          <span>{{ link.route.from }} <BaseIcon name="arrowRight" :size="16" /> {{ link.route.to }}</span>
          <small>{{ formatPrice(link.route.price) }}'den başlayan fiyatlarla</small>
        </template>
        <template v-else>{{ link.label }}</template>
      </NuxtLink>
    </div>
    <button v-if="links.length > 12" type="button" :aria-expanded="expanded" @click="expanded = !expanded">
      {{ expanded ? 'Daha Az Göster' : 'Tümünü Göster' }}
    </button>
  </section>
</template>

<style scoped>
button { height: 36px; padding: 0 12px; border: 1px solid transparent; background: transparent; color: #01007f; border-radius: 10px; }
.links { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.links + button { margin-top: 16px; }
a { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: #1d1e20; font-size: 18px; line-height: 28px; font-weight: 500; }
span { display: block; font-size: 16px; line-height: 24px; }
small { display: block; margin-top: 6px; font-size: 16px; line-height: 20px; font-weight: 400; color: #585b5e; white-space: normal; }
@media (max-width: 575px) { .links:has(small) { grid-template-columns: 1fr; } }
a:hover, button:hover { text-decoration: underline; }
@media (max-width: 1279px) { .links { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 767px) { .links { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
