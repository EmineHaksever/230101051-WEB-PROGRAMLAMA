<script setup lang="ts">
// MOLEKÜL: Rezervasyon adımlarının altında sabit duran çubuk: "Toplam tutar" ve sağda ilerleme düğmesi (slot).
defineProps<{ total: number; note?: string }>()
</script>

<template>
  <div class="bb">
    <div class="container bb__in">
      <div class="bb__sum">
        <span>Toplam tutar</span>
        <strong>{{ formatPrice(total) }}</strong>
        <small v-if="note">{{ note }}</small>
      </div>
      <div class="bb__act"><slot /></div>
    </div>
  </div>
</template>

<style scoped>
.bb { position: fixed; left: 0; right: 0; bottom: 0; z-index: 40; background: #fff; box-shadow: 0 -4px 16px rgba(20, 20, 20, 0.08); }
.bb__in { height: 80px; display: flex; align-items: center; justify-content: flex-end; gap: 24px; }
.bb__sum { display: flex; flex-direction: column; align-items: flex-end; line-height: 1.2; }
.bb__sum span { font-size: 14px; color: var(--c-text-soft); }
.bb__sum strong { font-size: 23px; font-weight: 600; color: var(--c-text); }
.bb__sum small { font-size: 12px; color: var(--c-text-soft); }
.bb__act { display: flex; gap: 12px; }
.bb__act :deep(.btn) { min-width: 220px; height: 48px; }
@media (max-width: 575px) { .bb__in { justify-content: space-between; height: 72px; } .bb__sum { align-items: flex-start; } .bb__act :deep(.btn) { min-width: 0; } }
</style>
