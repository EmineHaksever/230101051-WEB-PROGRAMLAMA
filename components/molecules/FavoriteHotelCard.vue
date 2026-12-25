<script setup lang="ts">
// MOLEKÜL: Favoriler sayfasının otel kartı (turna.com düzeni). Üstte kaydırılabilir görsel ve kalp; altında solda
// ad, yıldız, konum, puan ve tesis özellikleri, sağda toplam fiyat ve "Detayları Gör".
import type { Product } from '~/types'
import type { IconName } from '~/utils/icons'

const props = withDefaults(defineProps<{ hotel: Product; nights: number; adults?: number }>(), { adults: 2 })
defineEmits<{ remove: [] }>()

const photos = computed(() => props.hotel.photos.filter((id) => id > 0).slice(0, 6))
const index = ref(0)
const stars = computed(() => hotelStars(props.hotel))
const score = computed(() => props.hotel.rating * 2)
const place = computed(() => [hotelDistrict(props.hotel), props.hotel.city].filter(Boolean).join(', '))
const breakfast = computed(() => (/kahvaltı|her şey dahil|yarım pansiyon/i.test(props.hotel.subtitle) ? 'Kahvaltı Dahil' : 'Kahvaltı Hariç'))
// Önce Turna kartındaki özellikler, kalan yere otelin diğer özellikleri
const wanted = ['Havalimanı servisi', 'Otopark', 'Mavi bayrak', 'Elektrikli şarj istasyonu']
const labels: Record<string, string> = { 'Havalimanı servisi': 'Havaalanı Transferi', 'Elektrikli şarj istasyonu': 'Elektrikli şarj ist.' }
const facilities = computed<Array<{ label: string; icon: IconName }>>(() => {
  const own = props.hotel.features.slice(1)
  const ordered = [...wanted.filter((f) => own.includes(f)), ...own.filter((f) => !wanted.includes(f))]
  return ordered.slice(0, 4).map((f) => ({ label: labels[f] ?? f, icon: featureIcon(f) }))
})
</script>

<template>
  <article class="fh">
    <div class="fh__media">
      <BaseImage class="fh__photo" :photo="photos[index] ?? 0" :alt="hotel.title" :width="800" ratio="auto" fallback-icon="bed" />
      <button type="button" class="fh__fav" :aria-label="`${hotel.title} otelini favorilerden çıkar`" @click="$emit('remove')"><BaseIcon name="heart" :size="22" /></button>
      <div v-if="photos.length > 1" class="fh__dots">
        <button v-for="(_, i) in photos" :key="i" type="button" :class="{ on: i === index }" :aria-label="`${i + 1}. fotoğraf`" :aria-current="i === index || undefined" @click="index = i"><span /></button>
      </div>
    </div>
    <div class="fh__body">
      <div class="fh__info">
        <div class="fh__head">
          <h2><NuxtLink :to="`/urun/${hotel.id}`">{{ hotel.title }}</NuxtLink></h2>
          <span class="fh__stars" role="img" :aria-label="`${stars} yıldızlı`"><BaseIcon v-for="n in stars" :key="n" name="star" :size="16" /></span>
        </div>
        <p class="fh__place">{{ place }}</p>
        <p class="fh__score"><b>{{ score.toFixed(1) }}</b>{{ guestLabel(score) || 'Değerlendirildi' }}</p>
        <ul class="fh__feats">
          <li class="fh__meal"><BaseIcon name="check" :size="18" />{{ breakfast }}</li>
          <li v-for="f in facilities" :key="f.label"><BaseIcon :name="f.icon" :size="18" />{{ f.label }}</li>
        </ul>
      </div>
      <div class="fh__buy">
        <strong>{{ formatPrice(hotel.price * nights) }}</strong>
        <small>{{ nights }} gece, {{ adults }} Yetişkin</small>
        <BaseButton :to="`/urun/${hotel.id}`">Detayları Gör</BaseButton>
      </div>
    </div>
  </article>
</template>

<style scoped>
.fh { display: flex; flex-direction: column; min-width: 0; border: 1px solid var(--c-border); border-radius: 10px; overflow: hidden; background: #fff; }
.fh__media { position: relative; height: 220px; background: var(--c-bg-soft); }
.fh__photo { width: 100%; height: 100%; }
.fh__fav { position: absolute; top: 12px; right: 12px; display: grid; place-items: center; width: 40px; height: 40px; padding: 0; border: 0; border-radius: 50%; background: #fff; color: #e5162d; box-shadow: 0 1px 4px rgba(0, 0, 0, 0.18); }
.fh__dots { position: absolute; left: 50%; bottom: 4px; transform: translateX(-50%); display: flex; }
.fh__dots button { display: grid; place-items: center; width: 18px; height: 24px; padding: 0; border: 0; background: none; }
.fh__dots span { width: 8px; height: 8px; border-radius: 50%; background: rgba(255, 255, 255, 0.6); box-shadow: 0 0 2px rgba(0, 0, 0, 0.4); }
.fh__dots .on span { width: 10px; height: 10px; background: #fff; }
.fh__body { flex: 1; display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 16px; padding: 16px; }
.fh__head { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; }
.fh__head h2 { font-size: 17px; line-height: 24px; font-weight: 600; }
.fh__stars { display: inline-flex; color: #f5b400; }
.fh__place { margin-top: 2px; font-size: 14px; line-height: 20px; font-style: italic; color: var(--c-text-soft); }
.fh__score { display: flex; align-items: center; gap: 8px; margin-top: 10px; font-size: 14px; font-weight: 500; }
.fh__score b { display: grid; place-items: center; min-width: 34px; height: 26px; padding: 0 6px; border-radius: 6px; background: var(--c-primary); color: #fff; font-size: 14px; font-weight: 600; }
.fh__feats { display: grid; gap: 6px; margin-top: 12px; font-size: 13px; line-height: 18px; color: var(--c-text-soft); }
.fh__feats li { display: flex; align-items: center; gap: 8px; }
.fh__feats .fh__meal { color: var(--c-success); font-weight: 500; }
.fh__buy { align-self: end; display: flex; flex-direction: column; align-items: flex-end; text-align: right; }
.fh__buy strong { font-size: 20px; line-height: 28px; font-weight: 700; white-space: nowrap; }
.fh__buy small { font-size: 12px; color: var(--c-text-soft); }
.fh__buy .btn { margin-top: 10px; min-width: 150px; }
@media (max-width: 575px) {
  .fh__body { grid-template-columns: minmax(0, 1fr); }
  .fh__buy { align-self: stretch; }
  .fh__buy .btn { width: 100%; }
}
</style>
