<script setup lang="ts">
// MOLEKÜL: Siparişin tutar satırları (onay sayfası ve rezervasyon ayrıntısı ortak kullanır).
import type { Order } from '~/types'

defineProps<{ order: Order }>()
</script>

<template>
  <div>
    <SummaryRow label="Ara toplam" :value="order.subtotal" />
    <SummaryRow v-if="order.discount" :label="`İndirim (${order.couponCode})`" :value="order.discount" tone="discount" />
    <SummaryRow v-if="order.extrasTotal" label="Ek hizmetler" :value="order.extrasTotal" />
    <SummaryRow label="Hizmet bedeli" :value="order.serviceFee" />
    <SummaryRow label="Ödenen (demo)" :value="order.total" tone="total" />
  </div>
</template>
