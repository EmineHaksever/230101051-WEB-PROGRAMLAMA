<script setup lang="ts">
// SAYFA: Profilim (CSR, turna.com düzeni). "Kimlik Bilgilerim" formu Firestore users/{uid} belgesine (ya da demo
// deposuna) kaydedilir; "Parola Değişikliği" mevcut şifre sıfırlama e-postasını kullanır.
// T.C. Kimlik No yalnızca biçim olarak denetlenir, hiçbir yere kaydedilmez (yolcu listesinde de kaydedilmiyor).
import type { UserProfile } from '~/types'

useSeoMeta({ title: 'Profilim', robots: 'noindex' })
const auth = useAuthStore()
const toast = useToast()

// Ekrandaki biçimler: tarih GG/AA/YYYY, telefon 5XX XXX XX XX. Store'da YYYY-AA-GG ve 05XXXXXXXXX durur.
const toScreenDate = (iso: string): string => iso.split('-').reverse().join('/')
const toIsoDate = (s: string): string => s.split('/').reverse().join('-')
const groupPhone = (d: string): string => [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)].filter(Boolean).join(' ')
const digits = (s: string): string => s.replace(/\D/g, '')
const isRealDate = (s: string): boolean => {
  const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (!m) return false
  const d = new Date(`${toIsoDate(s)}T12:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.getUTCDate() === Number(m[1]) && Number(m[3]) >= 1900
}

const form = reactive({ firstName: '', lastName: '', birth: '', tcNo: '', foreign: false, phone: '', gender: '' as UserProfile['gender'] })
const { errors, validate, validateField } = useFormValidation(form, {
  firstName: [validators.required('Adınızı girin.'), validators.name(), validators.maxLength(40)],
  lastName: [validators.required('Soyadınızı girin.'), validators.name(), validators.maxLength(40)],
  birth: [
    (v) => v === '' || isRealDate(String(v)) || 'Tarihi Gün/Ay/Yıl olarak yazın.',
    (v) => validators.pastDate('Doğum tarihi bugünden önce olmalı.')(v === '' ? '' : toIsoDate(String(v)))
  ],
  tcNo: [(v) => form.foreign || validators.tcNo()(v)],
  phone: [(v) => validators.phone('Telefon 5XX XXX XX XX biçiminde olmalı.')(v === '' ? '' : `0${digits(String(v))}`)]
})
watch(() => auth.profile, (p) => {
  if (!p) return
  Object.assign(form, { firstName: p.firstName, lastName: p.lastName, birth: toScreenDate(p.birthDate), phone: groupPhone(digits(p.phone).replace(/^0/, '')), gender: p.gender })
}, { immediate: true })

// Yazarken biçimlendirme
const birth = computed({
  get: () => form.birth,
  set: (v: string) => {
    const deleting = v.length < form.birth.length
    const d = digits(v).slice(0, 8)
    form.birth = deleting ? v : [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('/')
  }
})
const phone = computed({
  get: () => form.phone,
  set: (v: string) => { form.phone = groupPhone(digits(v).replace(/^(90)?0?(?=5)/, '').slice(0, 10)) }
})
const tcNo = computed({ get: () => form.tcNo, set: (v: string) => { form.tcNo = digits(v).slice(0, 11) } })
const foreign = computed({ get: () => form.foreign, set: (v: boolean) => { form.foreign = v; if (v) form.tcNo = ''; validateField('tcNo') } })

const saving = ref(false)
async function save(): Promise<void> {
  if (!validate()) return
  saving.value = true
  try {
    await auth.updateProfile({
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      birthDate: form.birth ? toIsoDate(form.birth) : '',
      phone: form.phone ? `0${digits(form.phone)}` : '',
      gender: form.gender
    })
    toast.success('Bilgileriniz kaydedildi.')
  } catch (err) {
    toast.error(authErrorMessageOf(err))
  } finally {
    saving.value = false
  }
}
// SMS/e-posta servisi yok: kod pencerede gösterilir (benzetim), sonuç demoAccount store'unda tutulur
const store = useDemoAccountStore()
onMounted(() => store.load())
const verifying = ref<'email' | 'phone' | ''>('')
const typedPhone = computed(() => (form.phone ? `0${digits(form.phone)}` : ''))
const phoneOk = computed(() => store.phoneVerified && typedPhone.value === auth.profile?.phone)
function verifyPhone(): void {
  if (!form.phone) { toast.warning('Önce telefon numaranızı yazın.'); return }
  if (validateField('phone')) verifying.value = 'phone'
}
async function onVerified(): Promise<void> {
  const channel = verifying.value
  if (!channel) return
  try {
    // Doğrulanan numara profile de yazılır
    if (channel === 'phone' && typedPhone.value !== auth.profile?.phone) await auth.updateProfile({ phone: typedPhone.value })
    store.markVerified(channel, typedPhone.value)
    toast.success(channel === 'phone' ? 'Telefon numaranız doğrulandı.' : 'E-posta adresiniz doğrulandı.')
  } catch (err) {
    toast.error(authErrorMessageOf(err))
  } finally {
    verifying.value = ''
  }
}

const resetting = ref(false)
async function resetPassword(): Promise<void> {
  if (!auth.user) return
  resetting.value = true
  try {
    await auth.resetPassword(auth.user.email)
    if (auth.mode === 'demo') toast.info('Demo modunda e-posta gönderilmez; parolanız değişmedi.')
    else toast.success(`${auth.user.email} adresine parola yenileme bağlantısı gönderildi.`)
  } catch (err) {
    toast.error(authErrorMessageOf(err))
  } finally {
    resetting.value = false
  }
}
</script>

<template>
  <div class="acc">
    <AccountTabs />
    <form class="acc__card pr" novalidate @submit.prevent="save">
      <h2>Kimlik Bilgilerim</h2>
      <div class="pr__grid">
        <div>
          <BaseOutlinedInput v-model="form.firstName" label="Ad" autocomplete="given-name" :invalid="!!errors.firstName" @blur="validateField('firstName')" />
          <p v-if="errors.firstName" class="pr__err" role="alert">{{ errors.firstName }}</p>
        </div>
        <div>
          <BaseOutlinedInput v-model="form.lastName" label="Soyad" autocomplete="family-name" :invalid="!!errors.lastName" @blur="validateField('lastName')" />
          <p v-if="errors.lastName" class="pr__err" role="alert">{{ errors.lastName }}</p>
        </div>
        <div>
          <BaseOutlinedInput v-model="birth" label="Doğum Tarihi (Gün/Ay/Yıl)" type="tel" autocomplete="bday" :maxlength="10" :invalid="!!errors.birth" @blur="validateField('birth')" />
          <p v-if="errors.birth" class="pr__err" role="alert">{{ errors.birth }}</p>
        </div>
        <div>
          <div class="pr__in pr__in--tc">
            <BaseOutlinedInput v-model="tcNo" label="T.C. Kimlik No" type="tel" autocomplete="off" :maxlength="11" :disabled="form.foreign" :invalid="!!errors.tcNo" @blur="validateField('tcNo')" />
            <BaseCheckbox v-model="foreign" class="pr__end">T.C. vatandaşı değil</BaseCheckbox>
          </div>
          <p v-if="errors.tcNo" class="pr__err" role="alert">{{ errors.tcNo }}</p>
          <p v-else class="pr__hint">Yalnızca biçimi denetlenir, kaydedilmez.</p>
        </div>
        <div class="pr__in pr__in--mail">
          <BaseOutlinedInput :model-value="auth.user?.email ?? ''" label="E-posta" type="email" disabled />
          <button type="button" class="pr__end pr__ok" :title="store.emailVerified ? 'Yeniden doğrula' : ''" @click="verifying = 'email'">{{ store.emailVerified ? 'Doğrulandı' : 'Doğrula' }}<BaseIcon v-if="store.emailVerified" name="checkCircle" :size="18" /></button>
        </div>
        <div>
          <div class="pr__phone">
            <span class="pr__cc"><BaseFlagTr />+90</span>
            <BaseOutlinedInput v-model="phone" label="Cep Telefonu" type="tel" autocomplete="tel-national" :invalid="!!errors.phone" @blur="validateField('phone')" />
            <button type="button" class="pr__verify" :class="{ 'pr__verify--ok': phoneOk }" @click="verifyPhone"><BaseIcon v-if="phoneOk" name="checkCircle" :size="18" />{{ phoneOk ? 'Doğrulandı' : 'Doğrula' }}</button>
          </div>
          <p v-if="errors.phone" class="pr__err" role="alert">{{ errors.phone }}</p>
        </div>
      </div>
      <div class="pr__foot">
        <fieldset class="pr__gender">
          <legend>Cinsiyet</legend>
          <BaseRadio v-model="form.gender" value="erkek" name="pr-gender">Erkek</BaseRadio>
          <BaseRadio v-model="form.gender" value="kadin" name="pr-gender">Kadın</BaseRadio>
        </fieldset>
        <BaseButton type="submit" :loading="saving">Bilgilerimi Kaydet</BaseButton>
      </div>
    </form>

    <section class="acc__card pr pr__pass">
      <div>
        <h2>Parola Değişikliği</h2>
        <p>E-posta adresinize gelen bağlantıyla yeni bir parola belirleyebilirsiniz.</p>
      </div>
      <BaseButton :loading="resetting" @click="resetPassword">Parolayı Sıfırla</BaseButton>
    </section>
    <CodeVerifyModal
      :open="!!verifying" :title="verifying === 'email' ? 'E-posta doğrulama' : 'Telefon doğrulama'"
      :target="verifying === 'email' ? auth.user?.email ?? '' : `+90 ${form.phone}`" @close="verifying = ''" @verified="onVerified"
    />
  </div>
</template>

<style scoped>
/* Hesap sayfasında seçim rengi lacivert */
.pr { --c-purple: var(--c-primary); --c-purple-light: #ececf8; }
.pr__grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 16px; margin-top: 20px; }
.pr__err { margin-top: 4px; font-size: 12px; color: var(--c-danger); }
.pr__hint { margin-top: 4px; font-size: 12px; color: var(--c-text-muted); }
.pr__in { position: relative; }
.pr__end { position: absolute; right: 14px; top: 0; height: 56px; display: inline-flex; align-items: center; font-size: 13px; }
.pr__in--tc :deep(input:not([type='checkbox'])) { padding-right: 180px; }
.pr__in--mail :deep(input) { padding-right: 124px; background: #fff; color: var(--c-text); text-overflow: ellipsis; }
.pr__in--mail :deep(label) { background: #fff; }
.pr__ok { gap: 6px; padding: 0; border: 0; background: none; color: var(--c-text-soft); }
.pr__ok .icon { color: #47adaa; }
.pr__phone { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 8px; align-items: center; }
.pr__cc { display: inline-flex; align-items: center; gap: 8px; height: 56px; padding: 0 12px; border: 1px solid var(--c-border-strong); border-radius: 8px; font-size: 15px; }
.pr__cc svg { width: 22px; height: 22px; }
.pr__verify { display: inline-flex; align-items: center; gap: 6px; height: 44px; padding: 0 18px; border: 0; border-radius: 8px; background: var(--c-primary); color: #fff; font-size: 15px; font-weight: 500; }
.pr__verify--ok, .pr__verify--ok:hover { background: var(--c-success-light, #e8f6ef); color: var(--c-success); }
.pr__verify:not(.pr__verify--ok):hover { background: var(--c-primary-dark); }
.pr__foot { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; margin-top: 20px; }
.pr__gender { display: flex; flex-wrap: wrap; gap: 10px 24px; margin: 0; padding: 0; border: 0; }
.pr__gender legend { margin-bottom: 10px; padding: 0; font-size: 14px; font-weight: 500; }
.pr__pass { display: flex; justify-content: space-between; align-items: center; gap: 16px; }
.pr__pass p { margin-top: 6px; font-size: 14px; color: var(--c-text-soft); }
@media (max-width: 767px) {
  .pr__grid { grid-template-columns: minmax(0, 1fr); }
  .pr__foot, .pr__pass { flex-direction: column; align-items: stretch; }
}
@media (max-width: 420px) {
  .pr__in--tc :deep(input:not([type='checkbox'])) { padding-right: 16px; }
  .pr__in--tc .pr__end { position: static; height: auto; margin-top: 10px; }
  .pr__cc { padding: 0 8px; }
  .pr__verify { padding: 0 12px; }
}
</style>
