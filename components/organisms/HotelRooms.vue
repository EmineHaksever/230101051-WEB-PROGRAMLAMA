<script setup lang="ts">
// ORGANİZMA: Otel odaları bölümü. Tam genişlikte #f5f5f9 zeminli bant içinde tarih/konuk çubuğu, DealStrip ve oda kartları.
import type { Product, ProductVariant } from '~/types'

const props = defineProps<{ product: Product }>()
const { addToCart } = useCartActions()

const DEFAULT_CHECK_IN = '2026-12-22'
const DEFAULT_CHECK_OUT = '2026-12-23'

function toIsoDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00Z`)
  if (Number.isNaN(d.getTime())) return iso
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

function diffDays(startIso: string, endIso: string): number {
  const start = new Date(`${startIso}T12:00:00Z`).getTime()
  const end = new Date(`${endIso}T12:00:00Z`).getTime()
  if (Number.isNaN(start) || Number.isNaN(end)) return 1
  return Math.round((end - start) / 86_400_000)
}

const minCheckIn = ref(DEFAULT_CHECK_IN)
const checkIn = ref(DEFAULT_CHECK_IN)
const checkOut = ref(DEFAULT_CHECK_OUT)
const guests = ref(2)
const datesTouched = ref(false)
const busyId = ref<string | null>(null)

const maxNights = computed(() => Math.min(9, Math.max(1, props.product.stock)))
const minCheckOut = computed(() => addDays(checkIn.value, 1))
const maxCheckOut = computed(() => addDays(checkIn.value, maxNights.value))
const nights = computed(() => Math.max(1, Math.min(maxNights.value, diffDays(checkIn.value, checkOut.value))))

onMounted(() => {
  const todayIso = toIsoDate(new Date())
  minCheckIn.value = todayIso
  if (!datesTouched.value) {
    checkIn.value = addDays(todayIso, 1)
    checkOut.value = addDays(todayIso, 2)
  }
})

watch(() => props.product.id, () => {
  datesTouched.value = false
  checkOut.value = addDays(checkIn.value, 1)
  guests.value = 2
})

function onUpdateCheckIn(value: string): void {
  datesTouched.value = true
  checkIn.value = value
  const span = diffDays(value, checkOut.value)
  if (span < 1) checkOut.value = addDays(value, 1)
  else if (span > maxNights.value) checkOut.value = addDays(value, maxNights.value)
}

function onUpdateCheckOut(value: string): void {
  datesTouched.value = true
  const span = diffDays(checkIn.value, value)
  if (span < 1) checkOut.value = addDays(checkIn.value, 1)
  else if (span > maxNights.value) checkOut.value = addDays(checkIn.value, maxNights.value)
  else checkOut.value = value
}

function roomPhotos(index: number): number[] {
  const list = props.product.photos
  if (!list.length) return []
  const start = (index + 1) % list.length
  return [...list.slice(start), ...list.slice(0, start)]
}

function scrollToList(): void {
  if (!import.meta.client) return
  document.getElementById('odalar-listesi')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

async function addRoom(variant: ProductVariant): Promise<void> {
  busyId.value = variant.id
  try {
    await addToCart(props.product, variant, nights.value)
  } finally {
    busyId.value = null
  }
}

async function chooseAndCheckout(variant: ProductVariant): Promise<void> {
  busyId.value = variant.id
  try {
    await addToCart(props.product, variant, nights.value)
    await navigateTo('/sepet')
  } finally {
    busyId.value = null
  }
}
</script>

<template>
  <section id="odalar" class="hr hd-sec">
    <div class="container hr__inner">
      <h2 class="hr__title">Odalar</h2>

      <HotelStayBar
        :check-in="checkIn"
        :check-out="checkOut"
        :min-check-in="minCheckIn"
        :min-check-out="minCheckOut"
        :max-check-out="maxCheckOut"
        :nights="nights"
        :guests="guests"
        :unit="product.unit"
        @update:check-in="onUpdateCheckIn"
        @update:check-out="onUpdateCheckOut"
        @update:guests="guests = $event"
        @search="scrollToList"
      />

      <DealStrip />

      <div id="odalar-listesi" class="hr__list">
        <HotelRoomCard
          v-for="(v, idx) in product.variants"
          :key="v.id"
          :variant="v"
          :hotel-title="product.title"
          :photos="roomPhotos(idx)"
          :unit="product.unit"
          :nights="nights"
          :loading="busyId === v.id"
          :disabled="busyId !== null"
          @add="addRoom(v)"
          @choose="chooseAndCheckout(v)"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.hr {
  background: #f5f5f9;
  padding-block: 48px;
}

.hr__inner {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.hr__title {
  font-size: 29px;
  line-height: 40px;
  font-weight: 600;
  color: var(--c-text);
  margin: 0;
}

.hr__list {
  display: flex;
  flex-direction: column;
  gap: 24px;
  scroll-margin-top: calc(var(--header-h) + 72px);
}

@media (max-width: 767px) {
  .hr {
    padding-block: 32px;
  }

  .hr__title {
    font-size: 22px;
    line-height: 28px;
  }

  .hr__list {
    gap: 16px;
    scroll-margin-top: 124px;
  }
}
</style>
