<script setup lang="ts">
// ATOM: Fotoğraf. Önce public/images içindeki yerel kopya yüklenir (internetsiz sunumda da çalışır);
// yerel kopya yoksa Pexels denenir, o da olmazsa renkli bir yer tutucu gösterilir.
import type { IconName } from '~/utils/icons'

const props = withDefaults(defineProps<{ photo?: number; alt: string; width?: number; ratio?: string; eager?: boolean; fallbackIcon?: IconName }>(), {
  photo: undefined, width: 800, ratio: '4 / 3', eager: false, fallbackIcon: 'plane'
})
const attempt = ref(0)
const el = ref<HTMLImageElement | null>(null)
const src = computed(() => {
  if (!props.photo) return ''
  return attempt.value === 0 ? localPhotoUrl(props.photo) : attempt.value === 1 ? pexelsUrl(props.photo, props.width) : ''
})
watch(() => props.photo, () => { attempt.value = 0 })
// Sunucuda üretilen <img>, Vue tarayıcıda devreye girmeden hata verirse @error kaçırılır; bunu yüklemede yakalıyoruz.
onMounted(() => {
  if (el.value && el.value.complete && el.value.naturalWidth === 0) attempt.value++
})
</script>

<template>
  <div class="img" :style="{ aspectRatio: ratio }">
    <img v-if="src" ref="el" :key="src" :src="src" :alt="alt" :loading="eager ? 'eager' : 'lazy'" decoding="async" @error="attempt++">
    <div v-else class="img__fallback" role="img" :aria-label="alt"><svg class="icon" width="40" height="40" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path :d="icons[fallbackIcon]" /></svg></div>
  </div>
</template>

<style scoped>
.img { position: relative; overflow: hidden; background: var(--c-bg-soft); }
.img img { width: 100%; height: 100%; object-fit: cover; }
.img__fallback { position: absolute; inset: 0; display: grid; place-items: center; color: #fff; background: linear-gradient(135deg, var(--c-purple), var(--c-primary)); }
</style>
