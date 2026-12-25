<script setup lang="ts">
// MOLEKÜL: Şehir otel listeleme sayfası için yatay otel kartı (930x224).
import type { Product } from '~/types'

const props = defineProps<{ hotel: Product; favorite: boolean }>()
defineEmits<{ toggle: [] }>()

const photos = computed(() => props.hotel.photos.filter((id) => Number.isFinite(id) && id > 0))
const photoIndex = ref(0)
watch(() => props.hotel.id, () => { photoIndex.value = 0 })

const activePhoto = computed(() => photos.value[photoIndex.value] ?? props.hotel.photos[0])
const stars = computed(() => hotelStars(props.hotel))
const score = computed(() => props.hotel.rating * 2)
const ratingText = computed(() => guestLabel(score.value))

const locationText = computed(() => {
  const district = hotelDistrict(props.hotel)
  return district ? `${district}, ${props.hotel.city}` : props.hotel.city
})

const topFeatures = computed(() =>
  props.hotel.features.slice(0, 3).map((label) => ({ label, icon: featureIcon(label) }))
)
</script>

<template>
  <article class="hc">
    <div class="hc__media">
      <BaseImage class="hc__photo" :photo="activePhoto" :alt="hotel.title" :width="600" ratio="auto" fallback-icon="bed" />
      <button
        type="button"
        class="hc__fav"
        :class="{ 'hc__fav--on': favorite }"
        aria-label="Favori durumunu değiştir"
        :aria-pressed="favorite"
        @click.stop="$emit('toggle')"
      >
        <BaseIcon :name="favorite ? 'heart' : 'heartOutline'" :size="18" />
      </button>
      <div v-if="photos.length > 1" class="hc__dots" role="tablist" aria-label="Otel fotoğrafları">
        <button
          v-for="(_, index) in photos"
          :key="index"
          type="button"
          class="hc__dot-btn"
          :aria-label="`${index + 1}. fotoğraf`"
          :aria-selected="photoIndex === index"
          role="tab"
          @click.stop="photoIndex = index"
        >
          <span class="hc__dot" :class="{ 'hc__dot--active': photoIndex === index }" />
        </button>
      </div>
    </div>

    <div class="hc__body">
      <div class="hc__top">
        <div class="hc__head">
          <h3 class="hc__title">
            <NuxtLink :to="'/urun/' + hotel.id" class="hc__link">{{ hotel.title }}</NuxtLink>
          </h3>
          <span class="hc__stars" :aria-label="`${stars} yıldız`">
            <BaseIcon v-for="n in stars" :key="n" name="star" :size="16" />
          </span>
        </div>

        <p class="hc__loc">{{ locationText }}</p>

        <div class="hc__score">
          <span class="hc__badge">{{ score.toFixed(1) }}</span>
          <span v-if="ratingText" class="hc__word">{{ ratingText }}</span>
          <span v-if="ratingText" class="hc__sep" aria-hidden="true">•</span>
          <span class="hc__reviews">{{ hotel.reviewCount }} değerlendirme</span>
        </div>

        <ul v-if="topFeatures.length" class="hc__feats">
          <li v-for="feat in topFeatures" :key="feat.label" class="hc__feat">
            <BaseIcon :name="feat.icon" :size="16" class="hc__feat-ico" />
            <span>{{ feat.label }}</span>
          </li>
        </ul>
      </div>

      <div class="hc__actions">
        <NuxtLink :to="'/urun/' + hotel.id" class="hc__cta">Fiyatları Göster</NuxtLink>
      </div>
    </div>
  </article>
</template>

<style scoped>
.hc {
  position: relative;
  display: flex;
  gap: 16px;
  min-height: 224px;
  padding: 16px;
  border-radius: 10px;
  background: #fff;
  transition: box-shadow 0.15s ease;
}

.hc:hover {
  box-shadow: var(--shadow-sm);
}

.hc__media {
  position: relative;
  flex-shrink: 0;
  width: 280px;
  height: 192px;
  border-radius: 10px;
  overflow: hidden;
  background: var(--c-bg-soft);
}

.hc__media::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 44px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.35));
  pointer-events: none;
}

.hc__photo {
  width: 100%;
  height: 100%;
}

.hc__fav {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 2;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  color: var(--c-text);
  display: grid;
  place-items: center;
  transition: transform 0.15s ease, color 0.15s ease;
}

.hc__fav:hover {
  transform: scale(1.06);
}

.hc__fav--on {
  color: var(--c-danger);
}

.hc__dots {
  position: absolute;
  left: 50%;
  bottom: 8px;
  z-index: 2;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 2px;
}

.hc__dot-btn {
  padding: 3px;
  border: 0;
  background: none;
  display: grid;
  place-items: center;
}

.hc__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.55);
  transition: width 0.15s ease, height 0.15s ease, background 0.15s ease;
}

.hc__dot--active {
  width: 8px;
  height: 8px;
  background: #fff;
}

.hc__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
}

.hc__head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 8px;
}

.hc__title {
  font-size: 18px;
  line-height: 28px;
  font-weight: 600;
  color: var(--c-text);
}

.hc__link::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
}

.hc__stars {
  display: inline-flex;
  align-items: center;
  gap: 1px;
  color: #f5b400;
  flex-shrink: 0;
}

.hc__loc {
  margin-top: 2px;
  font-size: 14px;
  line-height: 20px;
  color: var(--c-text-soft);
}

.hc__score {
  margin-top: 12px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.hc__badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 26px;
  height: 20px;
  padding: 0 5px;
  border-radius: 4px;
  background: #1d1e20;
  color: #fff;
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
}

.hc__word {
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  color: var(--c-text);
}

.hc__sep,
.hc__reviews {
  font-size: 14px;
  line-height: 20px;
  color: var(--c-text-soft);
}

.hc__feats {
  margin-top: 12px;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 24px;
}

.hc__feat {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  line-height: 20px;
  color: var(--c-text-soft);
}

.hc__feat-ico {
  color: var(--c-text-soft);
}

.hc__actions {
  display: flex;
  justify-content: flex-end;
  margin-top: auto;
}

.hc__cta {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 173px;
  height: 40px;
  padding: 0 16px;
  border-radius: 10px;
  background: var(--c-primary);
  color: #fff;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  white-space: nowrap;
  transition: background 0.15s ease;
}

.hc__cta:hover {
  background: var(--c-primary-dark);
}

@media (max-width: 1023px) {
  .hc {
    flex-direction: column;
    min-height: 0;
  }

  .hc__media {
    width: 100%;
    height: 220px;
  }
}

@media (max-width: 575px) {
  .hc__cta {
    width: 100%;
  }
}
</style>
