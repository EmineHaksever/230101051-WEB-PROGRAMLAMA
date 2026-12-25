<script setup lang="ts">
// ORGANİZMA: Rezervasyon Kontrol penceresi (turna.com düzeni): ürün türü radyo düğmeleri (Uçuş · Otobüs · Otel ·
// Feribot · Araç), Rezervasyon Numarası ve Soyadı kutuları, "Rezervasyonu Kontrol Et". Rezervasyon kontrol sayfasına
// sorguyla gider; arama orada üyenin kendi rezervasyonları içinde PNR + yolcu soyadıyla yapılır.
import type { ProductType } from '~/types'

const ui = useUiStore()
const open = computed(() => ui.modal === 'bookingLookup')
useScrollLock(open)
const kinds: Array<[ProductType, string]> = [['flight', 'Uçuş'], ['bus', 'Otobüs'], ['hotel', 'Otel'], ['ferry', 'Feribot'], ['car', 'Araç']]
const form = reactive({ type: 'flight' as ProductType, pnr: '', surname: '' })
const { errors, validate, validateField } = useFormValidation(form, {
  pnr: [validators.required('Rezervasyon numarasını girin.'), (v) => /^[A-Z0-9]{6}$/i.test(String(v).trim()) || 'Rezervasyon numarası 6 karakterdir.'],
  surname: [validators.required('Soyadınızı girin.'), validators.name()]
})
async function submit(): Promise<void> {
  if (!validate()) return
  ui.closeModal()
  await navigateTo({ path: '/rezervasyon-kontrol', query: { pnr: form.pnr.trim().toUpperCase(), soyad: form.surname.trim(), tur: form.type } })
}
</script>

<template>
  <ModalShell :open="open" title="Rezervasyon Kontrol" @close="ui.closeModal()">
    <form class="bl" novalidate @submit.prevent="submit">
      <div class="bl__types" role="radiogroup" aria-label="Rezervasyon türü">
        <label v-for="[t, l] in kinds" :key="t" class="bl__type"><input v-model="form.type" type="radio" name="bl-type" :value="t"><span>{{ l }}</span></label>
      </div>
      <div class="bl__fields">
        <div>
          <BaseOutlinedInput v-model="form.pnr" label="Rezervasyon Numarası" :maxlength="6" :invalid="!!errors.pnr" @blur="validateField('pnr')" />
          <p v-if="errors.pnr" class="bl__err">{{ errors.pnr }}</p>
        </div>
        <div>
          <BaseOutlinedInput v-model="form.surname" label="Soyadı" autocomplete="family-name" :invalid="!!errors.surname" @blur="validateField('surname')" />
          <p v-if="errors.surname" class="bl__err">{{ errors.surname }}</p>
        </div>
      </div>
      <button type="submit" class="bl__btn">Rezervasyonu Kontrol Et</button>
    </form>
  </ModalShell>
</template>

<style scoped>
/* turna.com: radyolar 19px / 14px yazı, kutular 53px, aralar 15px; düğme 48px lacivert */
.bl__types { display: flex; justify-content: space-between; gap: 8px; padding: 4px 0; flex-wrap: wrap; }
.bl__type { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; color: var(--c-text); cursor: pointer; }
.bl__type input { appearance: none; width: 19px; height: 19px; margin: 0; border: 1.6px solid var(--c-border-strong); border-radius: 50%; background: #fff; display: grid; place-items: center; cursor: pointer; }
.bl__type input:checked { border-color: var(--c-primary); background: var(--c-primary); box-shadow: inset 0 0 0 4px #fff; }
.bl__fields { display: flex; flex-direction: column; gap: 15px; margin: 19px 0 18px; }
.bl__fields :deep(input) { height: 53px; }
.bl__fields :deep(label) { top: 14.5px; }
.bl__fields :deep(.oi--up label) { top: -8px; }
.bl__err { margin-top: 4px; font-size: 13px; color: var(--c-danger); }
.bl__btn { width: 100%; height: 48px; border: 0; border-radius: 10px; background: var(--c-primary); color: #fff; font-size: 16px; font-weight: 500; box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05); }
.bl__btn:hover { background: var(--c-primary-dark); }
</style>
