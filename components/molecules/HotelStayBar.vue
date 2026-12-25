<script setup lang="ts">
// MOLEKÜL: Otel detay "Odalar" bölümündeki tarih, konuk sayısı ve "Oda Bul" çubuğu.
const props = withDefaults(defineProps<{
  checkIn: string
  checkOut: string
  minCheckIn: string
  minCheckOut: string
  maxCheckOut: string
  nights: number
  guests: number
  maxGuests?: number
  unit?: string
}>(), {
  maxGuests: 6,
  unit: 'gece'
})

const emit = defineEmits<{
  'update:checkIn': [value: string]
  'update:checkOut': [value: string]
  'update:guests': [value: number]
  search: []
}>()

const checkInInput = ref<HTMLInputElement | null>(null)
const checkOutInput = ref<HTMLInputElement | null>(null)
const guestBoxRef = ref<HTMLElement | null>(null)
const guestOpen = ref(false)

function openPicker(input: HTMLInputElement | null): void {
  if (!input) return
  input.focus()
  if ('showPicker' in input && typeof input.showPicker === 'function') {
    try {
      input.showPicker()
    } catch {
      // Tarayıcı kullanıcı etkileşimi gerektirdiğinde sessizce geçilir.
    }
  }
}

function onDateChange(kind: 'checkIn' | 'checkOut', e: Event): void {
  const target = e.target as HTMLInputElement | null
  if (!target?.value) return
  if (kind === 'checkIn') emit('update:checkIn', target.value)
  else emit('update:checkOut', target.value)
}

function stepGuests(delta: number): void {
  const next = Math.max(1, Math.min(props.maxGuests, props.guests + delta))
  if (next !== props.guests) emit('update:guests', next)
}

function onDocClick(e: MouseEvent): void {
  if (!guestOpen.value) return
  const target = e.target as Node | null
  if (guestBoxRef.value && target && !guestBoxRef.value.contains(target)) {
    guestOpen.value = false
  }
}

function onKey(e: KeyboardEvent): void {
  if (e.key === 'Escape' && guestOpen.value) guestOpen.value = false
}

onMounted(() => {
  document.addEventListener('click', onDocClick)
  window.addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <form class="hsb" aria-label="Konaklama tarih ve konuk seçimi" @submit.prevent="emit('search')">
    <div class="hsb__dates">
      <div class="hsb__half" @click="openPicker(checkInInput)">
        <label class="hsb__lbl" for="hsb-checkin">Giriş Tarihi</label>
        <span class="hsb__val">{{ formatDate(checkIn) }}</span>
        <input
          id="hsb-checkin"
          ref="checkInInput"
          type="date"
          class="hsb__native"
          :value="checkIn"
          :min="minCheckIn"
          aria-label="Giriş Tarihi"
          @change="onDateChange('checkIn', $event)"
        >
      </div>

      <span class="hsb__sep" aria-hidden="true" />

      <div class="hsb__half" @click="openPicker(checkOutInput)">
        <label class="hsb__lbl" for="hsb-checkout">
          Çıkış Tarihi
          <span class="hsb__nights">({{ nights }} {{ unit }})</span>
        </label>
        <span class="hsb__val">{{ formatDate(checkOut) }}</span>
        <input
          id="hsb-checkout"
          ref="checkOutInput"
          type="date"
          class="hsb__native"
          :value="checkOut"
          :min="minCheckOut"
          :max="maxCheckOut"
          aria-label="Çıkış Tarihi"
          @change="onDateChange('checkOut', $event)"
        >
      </div>
    </div>

    <div ref="guestBoxRef" class="hsb__guest-wrap">
      <button
        type="button"
        class="hsb__guest-btn"
        :aria-expanded="guestOpen"
        aria-haspopup="dialog"
        @click="guestOpen = !guestOpen"
      >
        <span class="hsb__lbl">Konuk Sayısı</span>
        <span class="hsb__guest-row">
          <span class="hsb__val">{{ guests }} Yetişkin</span>
          <BaseIcon :name="guestOpen ? 'chevronUp' : 'chevronDown'" :size="18" class="hsb__caret" />
        </span>
      </button>

      <div v-if="guestOpen" class="hsb__pop" role="dialog" aria-label="Konuk sayısını ayarla">
        <div class="hsb__pop-row">
          <div>
            <strong>Yetişkin</strong>
            <span>12 yaş ve üzeri</span>
          </div>
          <div class="hsb__stepper">
            <button
              type="button"
              class="hsb__step"
              :disabled="guests <= 1"
              aria-label="Yetişkin sayısını azalt"
              @click="stepGuests(-1)"
            >
              <BaseIcon name="minus" :size="16" />
            </button>
            <span class="hsb__count">{{ guests }}</span>
            <button
              type="button"
              class="hsb__step"
              :disabled="guests >= maxGuests"
              aria-label="Yetişkin sayısını artır"
              @click="stepGuests(1)"
            >
              <BaseIcon name="plus" :size="16" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <button type="submit" class="hsb__submit">
      <span>Oda Bul</span>
      <BaseIcon name="chevronDoubleRight" :size="20" />
    </button>
  </form>
</template>

<style scoped>
.hsb {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 200px 142px;
  gap: 16px;
  align-items: stretch;
}

.hsb__dates {
  height: 66px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(20, 20, 60, 0.06);
}

.hsb__half {
  position: relative;
  height: 100%;
  padding: 12px 20px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
  border-radius: 10px;
  transition: background 0.15s ease;
}

.hsb__half:hover {
  background: #fafafe;
}

.hsb__half:focus-within {
  outline: 2px solid var(--c-primary);
  outline-offset: -2px;
}

.hsb__lbl {
  font-size: 12px;
  line-height: 16px;
  font-weight: 400;
  color: #585b5e;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.hsb__nights {
  color: var(--c-purple);
  font-weight: 600;
}

.hsb__val {
  font-size: 16px;
  line-height: 22px;
  font-weight: 600;
  color: var(--c-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.hsb__native {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
  border: 0;
  margin: 0;
}

.hsb__sep {
  width: 16px;
  height: 1px;
  background: #d0d0dc;
  flex-shrink: 0;
}

.hsb__guest-wrap {
  position: relative;
}

.hsb__guest-btn {
  width: 100%;
  height: 66px;
  padding: 12px 16px;
  border: 0;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 2px 10px rgba(20, 20, 60, 0.06);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  gap: 2px;
  text-align: left;
  transition: background 0.15s ease;
}

.hsb__guest-btn:hover {
  background: #fafafe;
}

.hsb__guest-btn:focus-visible {
  outline: 2px solid var(--c-primary);
  outline-offset: -2px;
}

.hsb__guest-row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.hsb__caret {
  color: #585b5e;
  flex-shrink: 0;
}

.hsb__pop {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 25;
  width: 248px;
  padding: 14px 16px;
  border-radius: 10px;
  border: 1px solid var(--c-border);
  background: #fff;
  box-shadow: var(--shadow);
}

.hsb__pop-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.hsb__pop-row strong {
  display: block;
  font-size: 14.5px;
  line-height: 20px;
  color: var(--c-text);
}

.hsb__pop-row span {
  font-size: 12px;
  color: #585b5e;
}

.hsb__stepper {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.hsb__step {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid var(--c-border-strong);
  background: #fff;
  color: var(--c-primary);
  display: grid;
  place-items: center;
  transition: border-color 0.15s, background 0.15s;
}

.hsb__step:hover:not(:disabled) {
  border-color: var(--c-primary);
  background: var(--c-primary-light);
}

.hsb__step:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.hsb__count {
  min-width: 18px;
  text-align: center;
  font-size: 15px;
  font-weight: 600;
  color: var(--c-text);
}

.hsb__submit {
  height: 66px;
  padding: 0 16px;
  border: 0;
  border-radius: 10px;
  background: #01007f;
  color: #fff;
  font-size: 18px;
  line-height: 24px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  white-space: nowrap;
  transition: background 0.15s ease, transform 0.1s ease;
}

.hsb__submit:hover {
  background: var(--c-primary-dark);
}

.hsb__submit:active {
  transform: scale(0.98);
}

@media (max-width: 991px) {
  .hsb {
    grid-template-columns: minmax(0, 1fr) 200px;
  }

  .hsb__submit {
    grid-column: 1 / -1;
    height: 54px;
  }
}

@media (max-width: 767px) {
  .hsb {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .hsb__dates {
    height: auto;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  }

  .hsb__half {
    padding: 12px 14px;
  }

  .hsb__val {
    font-size: 14.5px;
  }

  .hsb__guest-btn {
    height: 58px;
  }

  .hsb__pop {
    left: 0;
    right: auto;
    width: 100%;
  }
}
</style>
