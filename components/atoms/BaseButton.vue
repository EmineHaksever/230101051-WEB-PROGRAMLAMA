<script setup lang="ts">
// ATOM: Düğme. Bağlantı gerekiyorsa `to` verilir ve NuxtLink olarak çizilir.
import type { IconName } from '~/utils/icons'

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'purple'
const props = withDefaults(
  defineProps<{ variant?: Variant; size?: 'sm' | 'md' | 'lg'; to?: string; type?: 'button' | 'submit'; block?: boolean; loading?: boolean; disabled?: boolean; icon?: IconName; iconRight?: IconName }>(),
  { variant: 'primary', size: 'md', to: undefined, type: 'button', block: false, loading: false, disabled: false, icon: undefined, iconRight: undefined }
)
const classes = computed(() => ['btn', `btn--${props.variant}`, `btn--${props.size}`, { 'btn--block': props.block, 'btn--loading': props.loading }])
</script>

<template>
  <NuxtLink v-if="to" :to="to" :class="classes"><svg v-if="icon" class="icon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path :d="icons[icon]" /></svg><slot /><svg v-if="iconRight" class="icon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path :d="icons[iconRight]" /></svg></NuxtLink>
  <button v-else :type="type" :class="classes" :disabled="disabled || loading" :aria-busy="loading">
    <span v-if="loading" class="btn__spinner" role="status" aria-label="Yükleniyor" />
    <svg v-else-if="icon" class="icon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path :d="icons[icon]" /></svg>
    <slot />
    <svg v-if="iconRight" class="icon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path :d="icons[iconRight]" /></svg>
  </button>
</template>

<style scoped>
.btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; border: 1.5px solid transparent; border-radius: var(--radius-sm); font-weight: 600; white-space: nowrap; transition: background 0.15s, border-color 0.15s, color 0.15s, transform 0.1s; }
.btn:active:not(:disabled) { transform: scale(0.98); }
.btn:disabled { opacity: 0.55; cursor: not-allowed; }
.btn--sm { height: 34px; padding: 0 12px; font-size: 13px; }
.btn--md { height: 44px; padding: 0 20px; font-size: 15px; }
.btn--lg { height: 54px; padding: 0 28px; font-size: 17px; }
.btn--block { width: 100%; }
.btn__spinner { width: 16px; height: 16px; border: 2.5px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: btn-spin 0.7s linear infinite; opacity: 0.8; }
@keyframes btn-spin { to { transform: rotate(360deg); } }
.btn--primary { background: var(--c-primary); color: #fff; }
.btn--primary:hover:not(:disabled) { background: var(--c-primary-dark); }
.btn--purple { background: var(--c-purple); color: #fff; }
.btn--purple:hover:not(:disabled) { background: #4a2fa8; }
.btn--secondary { background: var(--c-primary-light); color: var(--c-primary); }
.btn--secondary:hover:not(:disabled) { background: #dcdaf7; }
.btn--outline { background: #fff; border-color: var(--c-border); color: var(--c-text); }
.btn--outline:hover:not(:disabled) { border-color: var(--c-primary); color: var(--c-primary); }
.btn--ghost { background: transparent; color: var(--c-primary); }
.btn--ghost:hover:not(:disabled) { background: var(--c-primary-light); }
.btn--danger { background: var(--c-danger); color: #fff; }
</style>
