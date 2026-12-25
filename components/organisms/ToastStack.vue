<script setup lang="ts">
// ORGANİZMA: Bildirim yığını (sağ alt köşe). ui store'daki toast listesini gösterir.
const ui = useUiStore()
const icon = { success: 'checkCircle', error: 'alert', info: 'info', warning: 'alert' } as const
</script>

<template>
  <div class="ts" aria-live="polite">
    <TransitionGroup name="fade">
      <div v-for="t in ui.toasts" :key="t.id" class="ts__item" :class="`ts--${t.type}`" role="status">
        <BaseIcon :name="icon[t.type]" :size="22" />
        <span>{{ t.message }}</span>
        <button type="button" aria-label="Kapat" @click="ui.dismissToast(t.id)"><BaseIcon name="close" :size="18" /></button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.ts { position: fixed; right: 20px; bottom: 20px; z-index: 200; display: flex; flex-direction: column; gap: 10px; width: min(380px, calc(100vw - 40px)); }
.ts__item { display: flex; align-items: center; gap: 10px; padding: 14px 16px; border-radius: var(--radius); background: #fff; box-shadow: var(--shadow-lg); border-left: 4px solid; font-size: 14px; }
.ts__item span { flex: 1; }
.ts__item button { border: 0; background: none; color: var(--c-text-muted); display: grid; }
.ts--success { border-color: var(--c-success); color: var(--c-success); }
.ts--error { border-color: var(--c-danger); color: var(--c-danger); }
.ts--info { border-color: var(--c-purple); color: var(--c-purple); }
.ts--warning { border-color: var(--c-warning); color: #a26500; }
.ts__item span { color: var(--c-text); }
</style>
