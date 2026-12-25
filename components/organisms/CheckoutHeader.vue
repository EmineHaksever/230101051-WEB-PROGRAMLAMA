<script setup lang="ts">
// ORGANİZMA: Rezervasyon üst şeridi (turna.com düzeni). Solda logo, ortada adım göstergesi
// ("Uçuş Seçimi ✓ — Yolcu Bilgileri — Ek Hizmetler — Ödeme"), sağda para birimi, Puan ve kullanıcı.
// Yönergedeki adres → kargo → ödeme sırası: Yolcu + fatura adresi → Ek hizmetler (teslimat) → Ödeme.
import type { StepItem } from '~/types'

const route = useRoute()
const cart = useCartStore()
const auth = useAuthStore()
const ui = useUiStore()
const { products } = useCartProducts()

const firstFlight = computed(() => cart.items.find((i) => i.type === 'flight'))
const backTo = computed(() => {
  const p = firstFlight.value ? products.value[firstFlight.value.productId] : undefined
  return p ? flightPathForProduct(p) : '/sepet'
})
const steps = computed<StepItem[]>(() => [
  { label: firstFlight.value ? 'Uçuş Seçimi' : 'Sepet', to: backTo.value },
  { label: 'Yolcu Bilgileri', to: '/odeme' },
  { label: 'Ek Hizmetler', to: '/odeme/ekstralar' },
  { label: 'Ödeme', to: '/odeme/onay' }
])
const current = computed(() => Math.max(1, steps.value.findIndex((s) => s.to === route.path.replace(/\/$/, ''))))
</script>

<template>
  <header class="lc__top">
    <div class="container lc__bar">
      <BaseLogo />
      <StepIndicator :steps="steps" :current="current" class="lc__steps" />
      <div class="lc__right">
        <button type="button" class="lc__lang" aria-label="Dil / Para Birimi: Türkçe, TRY" @click="ui.openModal('currency')">
          <BaseFlagTr />
          <span>TRY</span>
        </button>
        <PointsPopover />
        <UserMenu v-if="auth.isLoggedIn" />
      </div>
    </div>
  </header>
</template>

<style scoped>
.lc__top { position: sticky; top: 0; z-index: 30; background: #fff; border-bottom: 1px solid var(--c-border); }
.lc__bar { height: 72px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 20px; }
.lc__steps { justify-self: center; }
.lc__right { justify-self: end; display: flex; align-items: center; gap: 20px; }
.lc__lang { display: inline-flex; align-items: center; gap: 8px; border: 0; background: none; padding: 0; font-size: 16px; color: var(--c-text); }
.lc__lang svg { width: 24px; height: 24px; }
@media (max-width: 1023px) { .lc__lang { display: none; } }
@media (max-width: 767px) {
  /* Üstte logo ve kullanıcı menüsü, altında adımlar */
  .lc__bar { grid-template-columns: auto 1fr; height: auto; gap: 8px 12px; padding-block: 8px 10px; }
  .lc__bar > :first-child { transform: scale(0.85); transform-origin: left center; }
  .lc__steps { grid-row: 2; grid-column: 1 / -1; }
  .lc__right { gap: 12px; }
}
</style>
