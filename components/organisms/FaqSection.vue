<script setup lang="ts">
defineProps<{ title: string; items: { q: string; a: string }[] }>()
</script>

<template>
  <section v-if="items.length">
    <SectionHeader :title="title" />
    <div v-for="item in items" :key="item.q" class="answer">
      <h3>{{ item.q }}</h3>
      <p>{{ item.a }}</p>
    </div>
  </section>
</template>

<style scoped>
.answer { color: #1d1e20; overflow-wrap: anywhere; }
.answer + .answer { margin-top: 9px; }
h3, p { margin: 0; line-height: 24px; }
h3 { font-size: 18px; font-weight: 600; }
p { font-size: 16px; font-weight: 400; }
</style>
