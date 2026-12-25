<script setup lang="ts">
// ORGANİZMA: Mini sepet çekmecesi. Sepet store'una bağlıdır; adet değiştirir, ürün çıkarır, sepete/ödemeye götürür.
const ui = useUiStore()
const cart = useCartStore()
const route = useRoute()
const open = computed(() => ui.drawer === 'miniCart')
useScrollLock(open)
watch(() => route.fullPath, () => { if (open.value) ui.closeDrawer() })
</script>

<template>
  <DrawerShell :open="open" :title="`Sepetim (${cart.count})`" @close="ui.closeDrawer()">
    <EmptyState v-if="cart.isEmpty" icon="cart" title="Sepetiniz boş" text="Uçuş, otel ya da otobüs seçip sepete ekleyebilirsiniz.">
      <BaseButton variant="secondary" @click="ui.closeDrawer()">Alışverişe devam et</BaseButton>
    </EmptyState>
    <CartLine v-for="item in cart.items" :key="item.id" :item="item" compact @quantity="cart.setQuantity(item.id, $event)" @remove="cart.remove(item.id)" />
    <template v-if="!cart.isEmpty" #footer>
      <SummaryRow label="Ara toplam" :value="cart.subtotal" />
      <SummaryRow v-if="cart.discount" :label="`İndirim (${cart.couponCode})`" :value="cart.discount" tone="discount" />
      <BaseButton to="/sepet" variant="outline" block>Sepete git</BaseButton>
      <BaseButton to="/odeme" block icon-right="arrowRight">Satın al</BaseButton>
    </template>
  </DrawerShell>
</template>
