<script setup lang="ts">
// ORGANİZMA: Sipariş özeti kutusu (sepet ve ödeme adımlarında sağ sütun). Tutarlar store'lardan hesaplanır.
withDefaults(defineProps<{ showItems?: boolean; showExtras?: boolean; showCoupon?: boolean }>(), { showItems: true, showExtras: false, showCoupon: false })
const cart = useCartStore()
const checkout = useCheckoutStore()
const couponError = ref('')
const couponLoading = ref(false)
async function applyCoupon(code: string): Promise<void> {
  couponLoading.value = true
  couponError.value = await cart.applyCoupon(code)
  couponLoading.value = false
  if (!couponError.value) useToast().success(`${code} kodu uygulandı.`)
}
</script>

<template>
  <aside class="cs">
    <h2>Sipariş özeti</h2>
    <ul v-if="showItems" class="cs__items">
      <li v-for="i in cart.items" :key="i.id"><span>{{ i.title }} <small class="muted">· {{ i.variantName }} × {{ i.quantity }}</small></span><span>{{ formatPrice(i.unitPrice * i.quantity) }}</span></li>
    </ul>
    <CouponInput v-if="showCoupon" :applied="cart.couponCode" :error="couponError" :loading="couponLoading" @apply="applyCoupon" @remove="cart.removeCoupon()" />
    <p v-if="cart.couponCode && cart.couponResult.reason" class="cs__warn">{{ cart.couponResult.reason }}</p>
    <div class="cs__rows">
      <SummaryRow label="Ara toplam" :value="cart.subtotal" />
      <SummaryRow v-if="cart.discount" :label="`İndirim (${cart.couponCode})`" :value="cart.discount" tone="discount" />
      <SummaryRow v-if="showExtras && checkout.extrasAmount" label="Ek hizmetler" :value="checkout.extrasAmount" />
      <SummaryRow label="Hizmet bedeli" :value="SERVICE_FEE" />
      <SummaryRow label="Toplam" :value="showExtras ? checkout.grandTotal : cart.total + SERVICE_FEE" tone="total" />
    </div>
    <slot />
    <p class="cs__safe"><BaseIcon name="shield" :size="18" />Demo ödeme: kart bilgisi istenmez, gerçek ücret alınmaz.</p>
  </aside>
</template>

<style scoped>
.cs { position: sticky; top: calc(var(--header-h) + 16px); background: #fff; border: 1px solid var(--c-border); border-radius: var(--radius); padding: 20px; display: flex; flex-direction: column; gap: 14px; }
.cs h2 { font-size: 18px; }
.cs__items { display: flex; flex-direction: column; gap: 8px; font-size: 13.5px; }
.cs__items li { display: flex; justify-content: space-between; gap: 10px; }
.cs__warn { font-size: 12.5px; color: #a26500; background: var(--c-warning-light); padding: 8px 10px; border-radius: var(--radius-sm); }
.cs__safe { display: flex; gap: 6px; align-items: center; font-size: 12.5px; color: var(--c-success); }
</style>
