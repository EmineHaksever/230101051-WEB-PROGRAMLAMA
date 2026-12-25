<script setup lang="ts">
// MOLEKÜL: Otel detay "Odalar" bölümündeki oda kartı (300x200 fotoğraf, oda bilgileri, açılır olanaklar ve sağ altta fiyat/aksiyonlar).
import { mdiAccountMultipleOutline, mdiImageMultipleOutline, mdiRulerSquare } from '@mdi/js'
import type { ProductVariant } from '~/types'

const props = withDefaults(defineProps<{
  variant: ProductVariant
  hotelTitle: string
  photos: number[]
  unit: string
  nights: number
  loading?: boolean
  disabled?: boolean
}>(), {
  loading: false,
  disabled: false
})

const emit = defineEmits<{
  add: []
  choose: []
}>()

const photoIndex = ref(0)
const expanded = ref(false)

watch(() => props.variant.id, () => {
  photoIndex.value = 0
  expanded.value = false
})

const visibleDots = computed(() => props.photos.slice(0, 5))
const activePhoto = computed(() => props.photos[photoIndex.value] ?? props.photos[0])

const roomArea = computed(() => {
  for (const feat of props.variant.features) {
    const match = feat.match(/\d+\s*m²/i)
    if (match) return match[0]
  }
  const key = props.variant.id.toLocaleLowerCase('tr-TR')
  if (key.includes('suit')) return '55 m²'
  if (key.includes('aile')) return '45 m²'
  if (key.includes('manzara') || key.includes('deluxe')) return '32 m²'
  return '28 m²'
})

const roomCapacity = computed(() => {
  const first = props.variant.description.split(' · ')[0]?.trim()
  if (!first) return '2 Yetişkin'
  return first.replace(/(^|\s)([a-zçğıöşü])/gi, (m, sp: string, ch: string) => `${sp}${ch.toLocaleUpperCase('tr-TR')}`)
})

const boardConcept = computed(() => props.variant.description.split(' · ')[1]?.trim() ?? '')

const allAmenities = computed(() => {
  const list = [...props.variant.features]
  if (boardConcept.value && !list.some((f) => f.toLocaleLowerCase('tr-TR') === boardConcept.value.toLocaleLowerCase('tr-TR'))) {
    list.unshift(boardConcept.value)
  }
  return list
})

function isFreeCancel(text: string): boolean {
  return text.toLocaleLowerCase('tr-TR').includes('ücretsiz iptal')
}

function isNonRefundable(text: string): boolean {
  return text.toLocaleLowerCase('tr-TR').includes('iade edilemez')
}
</script>

<template>
  <article class="hrc">
    <div class="hrc__main">
      <div class="hrc__media">
        <BaseImage
          :photo="activePhoto"
          :alt="`${hotelTitle} – ${variant.name}`"
          :width="600"
          ratio="3 / 2"
          fallback-icon="bed"
        />

        <div v-if="visibleDots.length > 1" class="hrc__dots" role="tablist" aria-label="Oda fotoğrafları">
          <button
            v-for="(_, i) in visibleDots"
            :key="i"
            type="button"
            class="hrc__dot"
            :class="{ 'hrc__dot--on': i === photoIndex }"
            :aria-label="`${i + 1}. fotoğraf`"
            :aria-selected="i === photoIndex"
            @click="photoIndex = i"
          />
        </div>

        <span v-if="photos.length" class="hrc__count" aria-label="Fotoğraf sayısı">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path :d="mdiImageMultipleOutline" />
          </svg>
          <span>{{ photos.length }}</span>
        </span>
      </div>

      <div class="hrc__info">
        <h3 class="hrc__name">{{ variant.name }}</h3>

        <div class="hrc__specs">
          <span class="hrc__spec">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path :d="mdiRulerSquare" />
            </svg>
            <span>{{ roomArea }}</span>
          </span>
          <span class="hrc__spec">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path :d="mdiAccountMultipleOutline" />
            </svg>
            <span>{{ roomCapacity }}</span>
          </span>
        </div>

        <button
          type="button"
          class="hrc__toggle"
          :aria-expanded="expanded"
          @click="expanded = !expanded"
        >
          <span>Tüm olanaklar</span>
          <BaseIcon :name="expanded ? 'chevronUp' : 'chevronDown'" :size="18" />
        </button>
      </div>

      <div class="hrc__cta">
        <div class="hrc__amounts">
          <BasePrice :value="variant.price" :unit="unit" size="md" />
          <p v-if="nights > 1" class="hrc__total">
            {{ nights }} {{ unit }} toplam: <strong>{{ formatPrice(variant.price * nights) }}</strong>
          </p>
        </div>

        <div class="hrc__btns">
          <BaseButton
            variant="primary"
            size="md"
            icon="cart"
            class="hrc__btn hrc__btn--pri"
            :loading="loading"
            @click="emit('add')"
          >
            Sepete ekle
          </BaseButton>
          <BaseButton
            variant="outline"
            size="md"
            class="hrc__btn hrc__btn--sec"
            :disabled="disabled"
            @click="emit('choose')"
          >
            Seç ve ilerle
          </BaseButton>
        </div>
      </div>
    </div>

    <div v-if="expanded" class="hrc__drawer">
      <ul class="hrc__feats">
        <li
          v-for="feat in allAmenities"
          :key="feat"
          :class="{ 'hrc__feat--ok': isFreeCancel(feat), 'hrc__feat--muted': isNonRefundable(feat) }"
        >
          <BaseIcon
            :name="isFreeCancel(feat) ? 'shield' : isNonRefundable(feat) ? 'info' : 'check'"
            :size="16"
          />
          <span>{{ feat }}</span>
        </li>
      </ul>
    </div>
  </article>
</template>

<style scoped>
.hrc {
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 2px 12px rgba(20, 20, 60, 0.06);
  padding: 24px;
  min-height: 248px;
}

.hrc__main {
  display: flex;
  align-items: stretch;
  gap: 24px;
  min-height: 200px;
}

.hrc__media {
  position: relative;
  flex: 0 0 300px;
  width: 300px;
  height: 200px;
  border-radius: 8px;
  overflow: hidden;
  background: var(--c-bg-soft);
}

.hrc__media :deep(.img) {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  aspect-ratio: auto !important;
}

.hrc__dots {
  position: absolute;
  left: 50%;
  bottom: 10px;
  transform: translateX(-50%);
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  border-radius: 999px;
  background: rgba(29, 30, 32, 0.35);
}

.hrc__dot {
  width: 6px;
  height: 6px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.55);
  transition: transform 0.15s ease, background 0.15s ease;
}

.hrc__dot--on {
  background: #fff;
  transform: scale(1.25);
}

.hrc__count {
  position: absolute;
  right: 10px;
  bottom: 10px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 8px;
  border-radius: 999px;
  background: rgba(29, 30, 32, 0.72);
  color: #fff;
  font-size: 12px;
  line-height: 16px;
  font-weight: 600;
}

.hrc__info {
  flex: 1 1 260px;
  min-width: 0;
  max-width: 320px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.hrc__name {
  font-size: 18px;
  line-height: 28px;
  font-weight: 600;
  color: var(--c-text);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.hrc__specs {
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 16px;
  font-size: 14px;
  line-height: 19px;
  color: #585b5e;
}

.hrc__spec {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.hrc__toggle {
  margin-top: 16px;
  padding: 0;
  border: 0;
  background: none;
  color: #01007f;
  font-size: 16px;
  line-height: 21px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.hrc__toggle:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.hrc__cta {
  margin-left: auto;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: flex-end;
  gap: 12px;
  flex-shrink: 0;
}

.hrc__amounts {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  text-align: right;
}

.hrc__total {
  font-size: 13px;
  line-height: 18px;
  color: #585b5e;
}

.hrc__total strong {
  color: #01007f;
}

.hrc__btns {
  display: flex;
  align-items: center;
  gap: 10px;
}

.hrc__btn {
  height: 44px;
  border-radius: 10px;
}

.hrc__btn--pri {
  background: #01007f;
  padding: 0 20px;
}

.hrc__btn--sec {
  padding: 0 16px;
}

.hrc__drawer {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--c-border);
}

.hrc__feats {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 20px;
}

.hrc__feats li {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  line-height: 20px;
  color: #585b5e;
}

.hrc__feats .icon {
  color: var(--c-purple);
}

.hrc__feat--ok {
  color: var(--c-success) !important;
  font-weight: 600;
}

.hrc__feat--ok .icon {
  color: var(--c-success);
}

.hrc__feat--muted {
  color: var(--c-text-muted) !important;
}

.hrc__feat--muted .icon {
  color: var(--c-text-muted);
}

@media (max-width: 991px) {
  .hrc {
    min-height: 0;
  }

  .hrc__main {
    flex-wrap: wrap;
    min-height: 0;
  }

  .hrc__media {
    flex: 0 0 260px;
    width: 260px;
    height: 180px;
  }

  .hrc__info {
    max-width: none;
  }

  .hrc__cta {
    width: 100%;
    margin-left: 0;
    padding-top: 16px;
    border-top: 1px solid var(--c-border);
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }

  .hrc__amounts {
    align-items: flex-start;
    text-align: left;
  }
}

@media (max-width: 767px) {
  .hrc {
    padding: 16px;
  }

  .hrc__main {
    flex-direction: column;
    gap: 16px;
  }

  .hrc__media {
    flex: 0 0 auto;
    width: 100%;
    height: 200px;
  }

  .hrc__cta {
    flex-direction: column;
    align-items: stretch;
  }

  .hrc__btns {
    flex-direction: column;
  }

  .hrc__btn {
    width: 100%;
  }
}
</style>
