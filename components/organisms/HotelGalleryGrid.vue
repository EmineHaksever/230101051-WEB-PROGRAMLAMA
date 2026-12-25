<script setup lang="ts">
// ORGANİZMA: Otel fotoğraf ızgarası (masaüstünde 1 büyük + 2x2 küçük, mobilde tek büyük + yatay kaydırma, tam ekran galeri penceresi).
import { mdiImageMultipleOutline } from '@mdi/js'

const props = defineProps<{ photos: number[]; alt: string }>()

const activeMobile = ref(0)
const modalOpen = ref(false)
const modalIndex = ref(0)

const sidePhotos = computed(() => props.photos.slice(1, 5))
const currentMobilePhoto = computed(() => props.photos[activeMobile.value] ?? props.photos[0])

watch(() => props.photos, () => {
  activeMobile.value = 0
  modalIndex.value = 0
  modalOpen.value = false
})

function openGallery(index = 0): void {
  if (!props.photos.length) return
  modalIndex.value = Math.max(0, Math.min(index, props.photos.length - 1))
  modalOpen.value = true
}

function stepModal(delta: number): void {
  const total = props.photos.length
  if (total <= 1) return
  modalIndex.value = (modalIndex.value + delta + total) % total
}

function onKey(e: KeyboardEvent): void {
  if (!modalOpen.value) return
  if (e.key === 'ArrowRight') stepModal(1)
  if (e.key === 'ArrowLeft') stepModal(-1)
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <section class="hgg" aria-label="Otel fotoğrafları">
    <div class="hgg__desk" :class="{ 'hgg__desk--single': sidePhotos.length === 0 }">
      <button type="button" class="hgg__tile hgg__main" :aria-label="`${alt} – ana fotoğrafı büyüt`" @click="openGallery(0)">
        <BaseImage :photo="photos[0]" :alt="`${alt} – fotoğraf 1`" :width="1200" ratio="16 / 10" eager fallback-icon="bed" />
      </button>

      <div v-if="sidePhotos.length" class="hgg__sub" :class="`hgg__sub--n${sidePhotos.length}`">
        <button
          v-for="(photo, i) in sidePhotos"
          :key="`${photo}-${i}`"
          type="button"
          class="hgg__tile"
          :aria-label="`${alt} – ${i + 2}. fotoğrafı büyüt`"
          @click="openGallery(i + 1)"
        >
          <BaseImage :photo="photo" :alt="`${alt} – fotoğraf ${i + 2}`" :width="600" ratio="4 / 3" fallback-icon="bed" />
        </button>
      </div>

      <button v-if="photos.length" type="button" class="hgg__pill" @click="openGallery(0)">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path :d="mdiImageMultipleOutline" />
        </svg>
        <span>{{ photos.length }}+ Fotoğraf</span>
      </button>
    </div>

    <div class="hgg__mob">
      <div class="hgg__mob-hero">
        <button type="button" class="hgg__tile hgg__mob-main" :aria-label="`${alt} – galeriyi aç`" @click="openGallery(activeMobile)">
          <BaseImage :photo="currentMobilePhoto" :alt="`${alt} – fotoğraf ${activeMobile + 1}`" :width="900" ratio="16 / 10" eager fallback-icon="bed" />
        </button>
        <button v-if="photos.length" type="button" class="hgg__pill" @click="openGallery(activeMobile)">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path :d="mdiImageMultipleOutline" />
          </svg>
          <span>{{ photos.length }}+ Fotoğraf</span>
        </button>
      </div>
      <div v-if="photos.length > 1" class="hgg__mob-rail" role="list" aria-label="Diğer fotoğraflar">
        <button
          v-for="(photo, i) in photos"
          :key="`${photo}-m-${i}`"
          type="button"
          class="hgg__mob-thumb"
          :class="{ 'hgg__mob-thumb--on': i === activeMobile }"
          :aria-label="`${i + 1}. fotoğrafı göster`"
          @click="activeMobile = i"
        >
          <BaseImage :photo="photo" :alt="''" :width="240" ratio="4 / 3" fallback-icon="bed" />
        </button>
      </div>
    </div>

    <ModalShell :open="modalOpen" :title="`${alt} (${modalIndex + 1} / ${photos.length})`" width="920px" @close="modalOpen = false">
      <div class="hgg__lb">
        <div class="hgg__lb-stage">
          <BaseImage :photo="photos[modalIndex]" :alt="`${alt} – fotoğraf ${modalIndex + 1}`" :width="1400" ratio="16 / 10" eager fallback-icon="bed" />
          <template v-if="photos.length > 1">
            <button type="button" class="hgg__lb-nav hgg__lb-prev" aria-label="Önceki fotoğraf" @click="stepModal(-1)">
              <BaseIcon name="chevronLeft" :size="24" />
            </button>
            <button type="button" class="hgg__lb-nav hgg__lb-next" aria-label="Sonraki fotoğraf" @click="stepModal(1)">
              <BaseIcon name="chevronRight" :size="24" />
            </button>
          </template>
        </div>
        <div v-if="photos.length > 1" class="hgg__lb-thumbs">
          <button
            v-for="(photo, i) in photos"
            :key="`${photo}-lb-${i}`"
            type="button"
            class="hgg__lb-thumb"
            :class="{ 'hgg__lb-thumb--on': i === modalIndex }"
            :aria-label="`${i + 1}. fotoğraf`"
            @click="modalIndex = i"
          >
            <BaseImage :photo="photo" :alt="''" :width="220" ratio="4 / 3" fallback-icon="bed" />
          </button>
        </div>
      </div>
    </ModalShell>
  </section>
</template>

<style scoped>
.hgg { margin-top: 18px; }
.hgg__desk { position: relative; display: grid; grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); gap: 10px; height: 420px; }
.hgg__desk--single { grid-template-columns: 1fr; }
.hgg__tile { position: relative; border: 0; padding: 0; background: var(--c-bg-soft); border-radius: 10px; overflow: hidden; display: block; width: 100%; height: 100%; }
.hgg__tile { min-height: 0; }
/* Fotoğraf kutuyu doldurur; kendi en-boy oranıyla ızgarayı uzatmaz */
.hgg__tile :deep(.img) { position: absolute; inset: 0; width: 100%; height: 100%; aspect-ratio: auto !important; }
.hgg__tile :deep(img) { transition: transform 0.25s ease; }
.hgg__tile:hover :deep(img) { transform: scale(1.03); }
.hgg__sub { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: repeat(2, minmax(0, 1fr)); gap: 10px; height: 100%; }
.hgg__sub--n1 { grid-template-columns: 1fr; grid-template-rows: 1fr; }
.hgg__sub--n2 { grid-template-columns: 1fr; grid-template-rows: repeat(2, minmax(0, 1fr)); }
.hgg__sub--n3 .hgg__tile:first-child { grid-column: 1 / -1; }
.hgg__pill { position: absolute; right: 14px; bottom: 14px; z-index: 2; display: inline-flex; align-items: center; gap: 6px; height: 36px; padding: 0 14px; border: 0; border-radius: 999px; background: rgba(29, 30, 32, 0.72); backdrop-filter: blur(4px); color: #fff; font-size: 13.5px; font-weight: 600; transition: background 0.15s, transform 0.15s; }
.hgg__pill:hover { background: rgba(29, 30, 32, 0.88); transform: translateY(-1px); }

.hgg__mob { display: none; }
.hgg__mob-hero { position: relative; }
.hgg__mob-main { aspect-ratio: 16 / 10; height: auto; }
.hgg__mob-rail { display: flex; gap: 8px; margin-top: 10px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; padding-bottom: 2px; }
.hgg__mob-rail::-webkit-scrollbar { display: none; }
.hgg__mob-thumb { flex: 0 0 92px; scroll-snap-align: start; border: 2px solid transparent; border-radius: 10px; overflow: hidden; padding: 0; background: none; opacity: 0.72; }
.hgg__mob-thumb--on { border-color: var(--c-purple); opacity: 1; }

.hgg__lb { display: flex; flex-direction: column; gap: 12px; }
.hgg__lb-stage { position: relative; border-radius: 10px; overflow: hidden; }
.hgg__lb-nav { position: absolute; top: 50%; transform: translateY(-50%); width: 42px; height: 42px; border-radius: 50%; border: 0; background: rgba(255, 255, 255, 0.92); color: var(--c-text); display: grid; place-items: center; box-shadow: var(--shadow-sm); }
.hgg__lb-prev { left: 12px; }
.hgg__lb-next { right: 12px; }
.hgg__lb-thumbs { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px; }
.hgg__lb-thumb { flex: 0 0 96px; border: 2px solid transparent; border-radius: 8px; overflow: hidden; padding: 0; background: none; opacity: 0.65; }
.hgg__lb-thumb--on { border-color: var(--c-purple); opacity: 1; }

@media (max-width: 1023px) { .hgg__desk { height: 340px; } }
@media (max-width: 767px) {
  .hgg__desk { display: none; }
  .hgg__mob { display: block; }
  .hgg__pill { right: 10px; bottom: 10px; height: 34px; padding: 0 12px; font-size: 12.5px; }
}
</style>
