<script setup lang="ts">
// SAYFA: Eşleşmeyen her adres (catch-all rota). 404 hatası fırlatır; görünüm error.vue'dadır.
throw createError({ statusCode: 404, statusMessage: 'Aradığınız sayfa bulunamadı', fatal: true })
</script>

<template>
  <div />
</template>
