<script setup lang="ts">
// MOLEKÜL: Sayfa numaraları. Uzun listelerde aradaki sayfalar "…" ile kısaltılır.
const props = defineProps<{ page: number; totalPages: number }>()
const emit = defineEmits<{ change: [page: number] }>()
const pages = computed<Array<number | '…'>>(() => {
  const { page, totalPages } = props
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)
  const out: Array<number | '…'> = [1]
  const start = Math.max(2, page - 1)
  const end = Math.min(totalPages - 1, page + 1)
  if (start > 2) out.push('…')
  for (let i = start; i <= end; i++) out.push(i)
  if (end < totalPages - 1) out.push('…')
  out.push(totalPages)
  return out
})
function go(p: number): void {
  if (p >= 1 && p <= props.totalPages && p !== props.page) emit('change', p)
}
</script>

<template>
  <nav v-if="totalPages > 1" class="pg" aria-label="Sayfalar">
    <button type="button" :disabled="page <= 1" aria-label="Önceki sayfa" @click="go(page - 1)"><BaseIcon name="chevronLeft" :size="20" /></button>
    <template v-for="(p, i) in pages" :key="`${p}-${i}`">
      <span v-if="p === '…'" class="pg__gap">…</span>
      <button v-else type="button" :class="{ 'pg--on': p === page }" :aria-current="p === page ? 'page' : undefined" @click="go(p)">{{ p }}</button>
    </template>
    <button type="button" :disabled="page >= totalPages" aria-label="Sonraki sayfa" @click="go(page + 1)"><BaseIcon name="chevronRight" :size="20" /></button>
  </nav>
</template>

<style scoped>
.pg { display: flex; justify-content: center; align-items: center; gap: 6px; margin-top: 28px; flex-wrap: wrap; }
.pg button { min-width: 40px; height: 40px; padding: 0 8px; border: 1px solid var(--c-border); border-radius: var(--radius-sm); background: #fff; font-weight: 600; display: grid; place-items: center; }
.pg button:hover:not(:disabled) { border-color: var(--c-purple); color: var(--c-purple); }
.pg button:disabled { opacity: 0.4; cursor: not-allowed; }
.pg .pg--on { background: var(--c-primary); border-color: var(--c-primary); color: #fff; }
.pg__gap { padding: 0 4px; color: var(--c-text-muted); }
</style>
