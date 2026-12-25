<script setup lang="ts">
// ORGANİZMA: Otel detay yapışkan (sticky) sekme çubuğu. Tıklayınca ilgili bölüme kaydırır, kaydırmada aktif sekmeyi günceller.
interface HotelTabItem {
  id: string
  label: string
}

// Varsayılan liste defineProps içinde yazılır: defineProps derleme sırasında setup() dışına taşındığı için
// yerel bir değişkene başvuramaz.
const props = withDefaults(defineProps<{ tabs?: HotelTabItem[] }>(), {
  tabs: () => [
    { id: 'genel-bakis', label: 'Genel Bakış' },
    { id: 'odalar', label: 'Odalar' },
    { id: 'yorumlar', label: 'Yorumlar' },
    { id: 'otel-ozellikleri', label: 'Otel Özellikleri' },
    { id: 'otel-kosullari', label: 'Otel Koşulları' },
    { id: 'onemli-bilgiler', label: 'Önemli Bilgiler' }
  ]
})
const activeId = ref(props.tabs[0]?.id ?? 'genel-bakis')

let observer: IntersectionObserver | null = null
let lockUntil = 0

function selectTab(id: string): void {
  activeId.value = id
  lockUntil = performance.now() + 700
  const target = document.getElementById(id)
  target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

onMounted(() => {
  if (typeof IntersectionObserver === 'undefined') return
  observer = new IntersectionObserver(
    (entries) => {
      if (performance.now() < lockUntil) return
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (visible[0]?.target.id) activeId.value = visible[0].target.id
    },
    { rootMargin: '-150px 0px -60% 0px', threshold: 0 }
  )
  for (const tab of props.tabs) {
    const el = document.getElementById(tab.id)
    if (el) observer.observe(el)
  }
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
})
</script>

<template>
  <nav class="ht" aria-label="Otel bölümleri">
    <div class="container">
      <div class="ht__list" role="tablist">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          role="tab"
          class="ht__btn"
          :class="{ 'ht__btn--on': activeId === tab.id }"
          :aria-selected="activeId === tab.id"
          @click="selectTab(tab.id)"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.ht { position: sticky; top: calc(var(--header-h) - 1px); z-index: 30; margin-top: 22px; background: rgba(255, 255, 255, 0.96); backdrop-filter: blur(8px); border-bottom: 1px solid var(--c-border); }
.ht__list { display: flex; align-items: center; gap: 4px; overflow-x: auto; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
.ht__list::-webkit-scrollbar { display: none; }
.ht__btn { position: relative; flex: 0 0 auto; border: 0; background: none; padding: 14px 16px; font-size: 15px; font-weight: 500; color: var(--c-text-soft); white-space: nowrap; border-bottom: 3px solid transparent; transition: color 0.15s, border-color 0.15s; }
.ht__btn:hover { color: var(--c-text); }
.ht__btn--on { color: var(--c-purple); font-weight: 600; border-bottom-color: var(--c-purple); }
@media (max-width: 767px) {
  .ht { top: 59px; }
  .ht__btn { padding: 12px 12px; font-size: 14px; }
}
</style>
