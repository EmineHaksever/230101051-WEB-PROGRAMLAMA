<script setup lang="ts">
// MOLEKÜL: Yandan açılan çekmece kabuğu (mini sepet, mobil menü, mobil filtre).
const props = withDefaults(defineProps<{ open: boolean; title: string; side?: 'left' | 'right' }>(), { side: 'right' })
const emit = defineEmits<{ close: [] }>()
// Esc tuşu çekmeceyi kapatır (klavye erişilebilirliği)
function onKey(e: KeyboardEvent): void {
  if (e.key === 'Escape' && props.open) emit('close')
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <Transition name="fade"><div v-if="open" class="dr__bg" @click="emit('close')" /></Transition>
    <Transition :name="side === 'left' ? 'drawer-left' : 'drawer-right'">
      <aside v-if="open" class="dr" :class="`dr--${side}`" role="dialog" aria-modal="true" :aria-label="title">
        <header class="dr__head">
          <h2>{{ title }}</h2>
          <button type="button" class="dr__x" aria-label="Kapat" @click="emit('close')"><BaseIcon name="close" /></button>
        </header>
        <div class="dr__body"><slot /></div>
        <footer v-if="$slots.footer" class="dr__foot"><slot name="footer" /></footer>
      </aside>
    </Transition>
  </Teleport>
</template>

<style scoped>
.dr__bg { position: fixed; inset: 0; background: rgba(12, 10, 50, 0.5); z-index: 90; }
.dr { position: fixed; top: 0; bottom: 0; width: min(420px, 92vw); background: #fff; z-index: 91; display: flex; flex-direction: column; box-shadow: var(--shadow-lg); }
.dr--right { right: 0; }
.dr--left { left: 0; }
.dr__head { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; border-bottom: 1px solid var(--c-border); }
.dr__head h2 { font-size: 18px; }
.dr__x { border: 0; background: var(--c-bg-soft); width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; }
.dr__body { flex: 1; overflow-y: auto; padding: 8px 20px 20px; }
.dr__foot { border-top: 1px solid var(--c-border); padding: 16px 20px; display: flex; flex-direction: column; gap: 10px; }
</style>
