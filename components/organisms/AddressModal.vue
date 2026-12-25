<script setup lang="ts">
// ORGANİZMA: Adres ekleme/düzenleme penceresi (fatura adresi). Doğrulamalı form, Firestore addresses koleksiyonuna yazar.
import type { AddressInput } from '~/types'

const ui = useUiStore()
const account = useAccountStore()
const toast = useToast()
const open = computed(() => ui.modal === 'address')
useScrollLock(open)
const empty = (): AddressInput => ({ title: 'Ev', fullName: '', phone: '', city: '', district: '', line: '', postalCode: '', invoiceType: 'bireysel', companyName: '', taxNumber: '', isDefault: false })
const form = reactive<AddressInput>(empty())
const { errors, validate, validateField, clearErrors } = useFormValidation(form, {
  title: [validators.required(), validators.maxLength(30)],
  fullName: [validators.required(), validators.name(), validators.minLength(3)],
  phone: [validators.required(), validators.phone()],
  city: [validators.required()],
  district: [validators.required()],
  line: [validators.required(), validators.minLength(10, 'Adresi biraz daha ayrıntılı yazın.')],
  postalCode: [validators.postalCode()],
  companyName: [(v) => form.invoiceType !== 'kurumsal' || String(v).trim() !== '' || 'Şirket adını girin.'],
  taxNumber: [(v) => form.invoiceType !== 'kurumsal' || /^\d{10}$/.test(String(v)) || 'Vergi numarası 10 haneli olmalı.']
})
const saving = ref(false)
const cities = ['Adana', 'Ankara', 'Antalya', 'Bursa', 'Eskişehir', 'Gaziantep', 'İstanbul', 'İzmir', 'Kayseri', 'Konya', 'Muğla', 'Samsun', 'Trabzon'].map((c) => ({ value: c, label: c }))
const invoice = computed({ get: () => form.invoiceType as string, set: (v: string) => { form.invoiceType = v === 'kurumsal' ? 'kurumsal' : 'bireysel' } })

watch(open, (o) => {
  if (!o) return
  clearErrors()
  const existing = account.addresses.find((a) => a.id === ui.editingAddressId)
  Object.assign(form, existing ? { ...existing } : empty())
})

async function submit(): Promise<void> {
  if (!validate()) return
  saving.value = true
  try {
    await account.saveAddress({ ...form }, ui.editingAddressId || undefined)
    toast.success('Adres kaydedildi.')
    ui.closeModal()
  } catch (err) {
    toast.error(authErrorMessageOf(err))
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <ModalShell :open="open" :title="ui.editingAddressId ? 'Adresi düzenle' : 'Yeni adres'" width="640px" @close="ui.closeModal()">
    <form class="am" novalidate @submit.prevent="submit">
      <FormField label="Adres başlığı" for="am-title" :error="errors.title" required><BaseInput id="am-title" v-model="form.title" :invalid="!!errors.title" @blur="validateField('title')" /></FormField>
      <FormField label="Ad soyad" for="am-name" :error="errors.fullName" required><BaseInput id="am-name" v-model="form.fullName" autocomplete="name" :invalid="!!errors.fullName" @blur="validateField('fullName')" /></FormField>
      <FormField label="Telefon" for="am-phone" :error="errors.phone" hint="05XX XXX XX XX" required><BaseInput id="am-phone" v-model="form.phone" type="tel" inputmode="tel" autocomplete="tel" :invalid="!!errors.phone" @blur="validateField('phone')" /></FormField>
      <FormField label="İl" for="am-city" :error="errors.city" required><BaseSelect id="am-city" v-model="form.city" :options="cities" placeholder="Seçin" :invalid="!!errors.city" @blur="validateField('city')" /></FormField>
      <FormField label="İlçe" for="am-district" :error="errors.district" required><BaseInput id="am-district" v-model="form.district" :invalid="!!errors.district" @blur="validateField('district')" /></FormField>
      <FormField label="Posta kodu" for="am-postal" :error="errors.postalCode"><BaseInput id="am-postal" v-model="form.postalCode" inputmode="numeric" :maxlength="5" :invalid="!!errors.postalCode" @blur="validateField('postalCode')" /></FormField>
      <FormField label="Açık adres" for="am-line" :error="errors.line" class="am__wide" required><BaseTextarea id="am-line" v-model="form.line" :rows="3" :invalid="!!errors.line" @blur="validateField('line')" /></FormField>
      <div class="am__wide am__radios">
        <BaseRadio v-model="invoice" value="bireysel" name="am-invoice">Bireysel fatura</BaseRadio>
        <BaseRadio v-model="invoice" value="kurumsal" name="am-invoice">Kurumsal fatura</BaseRadio>
      </div>
      <template v-if="form.invoiceType === 'kurumsal'">
        <FormField label="Şirket adı" for="am-company" :error="errors.companyName" required><BaseInput id="am-company" v-model="form.companyName" :invalid="!!errors.companyName" @blur="validateField('companyName')" /></FormField>
        <FormField label="Vergi numarası" for="am-tax" :error="errors.taxNumber" required><BaseInput id="am-tax" v-model="form.taxNumber" inputmode="numeric" :maxlength="10" :invalid="!!errors.taxNumber" @blur="validateField('taxNumber')" /></FormField>
      </template>
      <BaseCheckbox v-model="form.isDefault" class="am__wide">Varsayılan adresim olsun</BaseCheckbox>
      <div class="am__wide am__btns">
        <BaseButton variant="outline" @click="ui.closeModal()">Vazgeç</BaseButton>
        <BaseButton type="submit" :loading="saving">Kaydet</BaseButton>
      </div>
    </form>
  </ModalShell>
</template>

<style scoped>
.am { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.am__wide { grid-column: 1 / -1; }
.am__radios { display: flex; gap: 20px; }
.am__btns { display: flex; justify-content: flex-end; gap: 8px; }
@media (max-width: 575px) { .am { grid-template-columns: 1fr; } }
</style>
