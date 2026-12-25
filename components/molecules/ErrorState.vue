<script setup lang="ts">
// MOLEKÜL: Hata durumu (API'ye ulaşılamadı vb.) ve Tekrar dene düğmesi.
withDefaults(defineProps<{ message?: string }>(), { message: 'Bir şeyler ters gitti.' })
defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="err" role="alert">
    <BaseIcon name="alert" :size="40" />
    <h3>İçerik yüklenemedi</h3>
    <p>{{ message }}</p>
    <BaseButton variant="outline" icon="change" @click="$emit('retry')">Tekrar dene</BaseButton>
  </div>
</template>

<style scoped>
.err { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 10px; padding: 40px 20px; color: var(--c-danger); background: var(--c-danger-light); border-radius: var(--radius); }
.err h3 { color: var(--c-text); }
.err p { color: var(--c-text-soft); }
</style>
