<script setup lang="ts">
// SAYFA: Sepet (CSR). Satırlar, adet, indirim kodu, tutar özeti. Ödeme adımına geçer (giriş gerekir).
useSeoMeta({ title: 'Sepetim', robots: 'noindex' })
const cart = useCartStore()
const auth = useAuthStore()
const ready = ref(false)
onMounted(async () => {
  await auth.waitUntilReady()
  ready.value = true
})
async function clearAll(): Promise<void> {
  await cart.clear()
  useToast().info('Sepet boşaltıldı.')
}
</script>

<template>
  <div class="container section">
    <BreadcrumbTrail :items="[{ label: 'Sepetim', to: '/sepet' }]" />
    <h1 class="cart-title">Sepetim <span v-if="ready && !cart.isEmpty" class="muted">({{ cart.count }} ürün)</span></h1>
    <div v-if="!ready" class="cart-grid"><div><BaseSkeleton v-for="i in 3" :key="i" height="110px" style="margin-bottom: 12px" /></div><BaseSkeleton height="320px" /></div>
    <EmptyState v-else-if="cart.isEmpty" icon="cart" title="Sepetiniz boş" text="Uçuş, otel, otobüs, araç ya da feribot seçip sepete ekleyebilirsiniz." action-label="Fırsatlara göz at" action-to="/" />
    <div v-else class="cart-grid">
      <section class="cart-list">
        <div class="cart-list__head"><strong>Ürünler</strong><button type="button" @click="clearAll"><BaseIcon name="trash" :size="16" />Sepeti boşalt</button></div>
        <CartLine v-for="item in cart.items" :key="item.id" :item="item" @quantity="cart.setQuantity(item.id, $event)" @remove="cart.remove(item.id)" />
        <p class="cart-note"><BaseIcon name="info" :size="18" />Uçuş ve otobüslerde adet yolcu sayısıdır; otelde gece, araçta gün sayısıdır.</p>
      </section>
      <CheckoutSummary :show-items="false" show-coupon>
        <BaseButton to="/odeme" size="lg" block icon-right="arrowRight">Satın al</BaseButton>
        <p v-if="!auth.isLoggedIn" class="muted cart-login">Devam etmek için giriş yapmanız istenecek.</p>
      </CheckoutSummary>
    </div>
  </div>
</template>

<style scoped>
.cart-title { font-size: 28px; margin: 16px 0 20px; }
.cart-grid { display: grid; grid-template-columns: 1fr 360px; gap: 28px; align-items: start; }
.cart-list { background: #fff; border: 1px solid var(--c-border); border-radius: var(--radius); padding: 8px 20px 16px; }
.cart-list__head { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--c-border); }
.cart-list__head button { display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; color: var(--c-danger); font-weight: 600; font-size: 13px; }
.cart-note { display: flex; gap: 6px; align-items: center; font-size: 13px; color: var(--c-text-soft); margin-top: 14px; }
.cart-login { font-size: 12.5px; text-align: center; }
@media (max-width: 991px) { .cart-grid { grid-template-columns: 1fr; } }
</style>
