<script setup lang="ts">
// MOLEKÜL: Rezervasyon sayfasındaki tek yolcu formu (turna.com düzeni): Ad, Soyad, Doğum Tarihi (Gün/Ay/Yıl),
// T.C. Kimlik No + "T.C. vatandaşı değil", Cinsiyet (Erkek/Kadın), "Yolcu Listeme Ekle". Doğrulama sayfadadır;
// bu bileşen hataları prop olarak alır ve alan bırakılınca `check` olayı yollar.
import type { Passenger } from '~/types'

type Key = 'firstName' | 'lastName' | 'gender' | 'birthDate' | 'tcNo'
const p = defineModel<Passenger>({ required: true })
const save = defineModel<boolean>('save', { default: false })
defineProps<{ index: number; errors?: Partial<Record<Key, string>> }>()
const emit = defineEmits<{ check: [key: Key] }>()

const months = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']
const pad = (n: number): string => String(n).padStart(2, '0')
const dayOptions = Array.from({ length: 31 }, (_, i) => ({ value: pad(i + 1), label: String(i + 1) }))
const monthOptions = months.map((m, i) => ({ value: pad(i + 1), label: m }))
const yearOptions = Array.from({ length: 90 }, (_, i) => ({ value: String(2014 - i), label: String(2014 - i) }))

const parts = computed(() => {
  const [y = '', m = '', d = ''] = (p.value.birthDate || '--').split('-')
  return { y, m, d }
})
function setPart(key: 'y' | 'm' | 'd', value: string): void {
  const next = { ...parts.value, [key]: value }
  p.value.birthDate = `${next.y}-${next.m}-${next.d}`
  if (next.y && next.m && next.d) emit('check', 'birthDate')
}
const day = computed({ get: () => parts.value.d, set: (v: string) => setPart('d', v) })
const month = computed({ get: () => parts.value.m, set: (v: string) => setPart('m', v) })
const year = computed({ get: () => parts.value.y, set: (v: string) => setPart('y', v) })
const foreign = computed({ get: () => !!p.value.foreign, set: (v: boolean) => { p.value.foreign = v; if (v) p.value.tcNo = ''; emit('check', 'tcNo') } })
function setGender(g: 'erkek' | 'kadin'): void { p.value.gender = g; emit('check', 'gender') }
</script>

<template>
  <fieldset class="pf">
    <legend class="pf__title"><span>Yetişkin</span><small>{{ index + 1 }}. Yolcu</small></legend>
    <div class="pf__row">
      <div><BaseOutlinedInput v-model="p.firstName" label="Ad" autocomplete="given-name" :invalid="!!errors?.firstName" @blur="emit('check', 'firstName')" /><p v-if="errors?.firstName" class="pf__err">{{ errors.firstName }}</p></div>
      <div><BaseOutlinedInput v-model="p.lastName" label="Soyad" autocomplete="family-name" :invalid="!!errors?.lastName" @blur="emit('check', 'lastName')" /><p v-if="errors?.lastName" class="pf__err">{{ errors.lastName }}</p></div>
    </div>
    <div class="pf__row">
      <div>
        <p class="pf__label">Doğum Tarihi</p>
        <div class="pf__date">
          <BaseOutlinedSelect v-model="day" label="Gün" :options="dayOptions" :invalid="!!errors?.birthDate" />
          <BaseOutlinedSelect v-model="month" label="Ay" :options="monthOptions" :invalid="!!errors?.birthDate" />
          <BaseOutlinedSelect v-model="year" label="Yıl" :options="yearOptions" :invalid="!!errors?.birthDate" />
        </div>
        <p v-if="errors?.birthDate" class="pf__err">{{ errors.birthDate }}</p>
      </div>
      <div>
        <p class="pf__label">Kimlik Bilgisi</p>
        <BaseOutlinedInput v-model="p.tcNo" label="T.C. Kimlik No" :maxlength="11" :disabled="foreign" :invalid="!!errors?.tcNo" @blur="emit('check', 'tcNo')" />
        <p v-if="errors?.tcNo" class="pf__err">{{ errors.tcNo }}</p>
        <BaseCheckbox v-model="foreign" class="pf__cb">T.C. vatandaşı değil</BaseCheckbox>
      </div>
    </div>
    <div class="pf__row pf__row--end">
      <div>
        <p class="pf__label">Cinsiyet</p>
        <div class="pf__gender" role="radiogroup" aria-label="Cinsiyet">
          <button type="button" role="radio" :aria-checked="p.gender === 'erkek'" :class="{ on: p.gender === 'erkek', bad: !!errors?.gender }" @click="setGender('erkek')">Erkek</button>
          <button type="button" role="radio" :aria-checked="p.gender === 'kadin'" :class="{ on: p.gender === 'kadin', bad: !!errors?.gender }" @click="setGender('kadin')">Kadın</button>
        </div>
        <p v-if="errors?.gender" class="pf__err">{{ errors.gender }}</p>
      </div>
      <BaseCheckbox v-model="save" class="pf__cb">Yolcu Listeme Ekle</BaseCheckbox>
    </div>
  </fieldset>
</template>

<style scoped>
.pf { border: 0; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 20px; min-width: 0; }
.pf + .pf { border-top: 1px solid var(--c-border); padding-top: 24px; }
.pf__title { display: flex; align-items: baseline; gap: 8px; margin-bottom: 16px; padding: 0; }
.pf__title span { font-size: 18px; font-weight: 600; }
.pf__title small { font-size: 14px; color: var(--c-text-soft); }
.pf__row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
.pf__row--end { align-items: end; }
.pf__label { font-size: 14px; color: var(--c-text-soft); margin-bottom: 10px; }
.pf__date { display: grid; grid-template-columns: 1fr 1.3fr 1.1fr; gap: 8px; }
.pf__cb { margin-top: 12px; }
.pf__gender { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.pf__gender button { height: 56px; border: 1px solid var(--c-border-strong); border-radius: 8px; background: #fff; font-size: 16px; color: var(--c-text); }
.pf__gender button.on { border-color: var(--c-purple); box-shadow: 0 0 0 1px var(--c-purple); color: var(--c-purple); font-weight: 600; background: var(--c-purple-light); }
.pf__gender button.bad:not(.on) { border-color: var(--c-danger); }
.pf__err { color: var(--c-danger); font-size: 12px; margin-top: 4px; }
@media (max-width: 767px) { .pf__row { grid-template-columns: 1fr; } }
</style>
