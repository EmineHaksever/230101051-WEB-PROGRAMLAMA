<script setup lang="ts">
// MOLEKÜL: Uçuş sonuçlarının sağ sütunundaki bilgi kutusu. Görsel, başlık ve kısa metin; alttaki noktalarla geçilir.
defineProps<{ slides: Array<{ image: string; title: string; text: string; to: string }> }>()
const active = ref(0)
</script>

<template>
  <div class="is">
    <!-- Slaytlar üst üste durur; kutu en uzun slayta göre boylanır, geçişte sayfa oynamaz -->
    <div class="is__stage">
      <NuxtLink v-for="(s, i) in slides" :key="s.title" :to="s.to" class="is__slide" :class="{ on: i === active }">
        <img :src="s.image" alt="" width="72" height="72">
        <strong>{{ s.title }}</strong>
        <span>{{ s.text }}</span>
      </NuxtLink>
    </div>
    <div class="is__dots">
      <button v-for="(s, i) in slides" :key="s.title" type="button" :class="{ on: i === active }" :aria-label="s.title" :aria-current="i === active" @click="active = i" />
    </div>
  </div>
</template>

<style scoped>
.is { padding: 20px 20px 14px; background: #fff; border: 1px solid var(--c-border); border-radius: 10px; }
.is__stage { display: grid; }
.is__slide { grid-area: 1 / 1; display: flex; flex-direction: column; align-items: center; text-align: center; visibility: hidden; opacity: 0; transition: opacity 0.2s; }
.is__slide.on { visibility: visible; opacity: 1; }
.is__slide img { width: 72px; height: 72px; object-fit: contain; }
.is__slide strong { margin-top: 14px; font-size: 16px; line-height: 21px; font-weight: 600; color: var(--c-text); }
.is__slide span { margin-top: 8px; font-size: 14px; line-height: 23px; color: var(--c-text-soft); }
.is__dots { display: flex; justify-content: center; gap: 2px; margin-top: 6px; }
/* Nokta 8px, tıklama alanı daha büyük */
.is__dots button { display: grid; place-items: center; height: 20px; padding: 0 4px; border: 0; background: none; }
.is__dots button::before { content: ''; width: 8px; height: 8px; border-radius: 8px; background: #e1e1ef; transition: width 0.2s, background 0.2s; }
.is__dots button.on::before { width: 24px; background: #c8c5e8; }
</style>
