<script setup lang="ts">
// Genel hata sayfası: 404 ve beklenmeyen hatalar (500) için. Nuxt hata durumunda bu dosyayı gösterir.
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const is404 = computed(() => props.error.statusCode === 404)
useSeoMeta({ title: () => (is404.value ? 'Sayfa bulunamadı' : 'Bir hata oluştu'), robots: 'noindex' })
function home(): void {
  void clearError({ redirect: '/' })
}
</script>

<template>
  <NuxtLayout name="default">
    <section class="container err-page">
      <span class="err-page__code">{{ error.statusCode }}</span>
      <h1>{{ is404 ? 'Aradığınız sayfa bulunamadı' : 'Beklenmeyen bir hata oluştu' }}</h1>
      <p>{{ is404 ? 'Adres yanlış yazılmış ya da sayfa kaldırılmış olabilir.' : 'Sayfayı yenilemeyi deneyin. Sorun sürerse API sunucusunun çalıştığından emin olun (npm run api).' }}</p>
      <p v-if="!is404 && error.message" class="muted err-page__msg">{{ error.message }}</p>
      <div class="err-page__btns">
        <BaseButton icon="home" @click="home">Ana sayfaya dön</BaseButton>
        <BaseButton to="/sss" variant="outline">Yardım</BaseButton>
      </div>
    </section>
  </NuxtLayout>
</template>

<style scoped>
.err-page { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 14px; padding: 80px 20px; }
.err-page__code { font-size: 96px; font-weight: 800; color: var(--c-purple); line-height: 1; font-family: var(--font-logo); }
.err-page h1 { font-size: 28px; }
.err-page p { color: var(--c-text-soft); max-width: 520px; }
.err-page__msg { font-size: 13px; }
.err-page__btns { display: flex; gap: 10px; margin-top: 8px; }
</style>
