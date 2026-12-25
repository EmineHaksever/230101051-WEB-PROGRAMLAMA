<script setup lang="ts">
// SAYFA: Üye ol (CSR, auth layout, guest middleware). Doğrulamalı kayıt formu; profil Firestore users koleksiyonuna yazılır.
definePageMeta({ layout: 'auth', middleware: 'guest' })
useSeoMeta({ title: 'Üye ol', robots: 'noindex' })
const auth = useAuthStore()
const route = useRoute()
const toast = useToast()
const form = reactive({ firstName: '', lastName: '', email: '', phone: '', password: '', passwordAgain: '', terms: false })
const { errors, validate, validateField } = useFormValidation(form, {
  firstName: [validators.required('Adınızı girin.'), validators.name(), validators.minLength(2)],
  lastName: [validators.required('Soyadınızı girin.'), validators.name(), validators.minLength(2)],
  email: [validators.required('E-posta adresinizi girin.'), validators.email()],
  phone: [validators.required('Telefon numaranızı girin.'), validators.phone()],
  password: [validators.required('Bir şifre belirleyin.'), validators.password()],
  passwordAgain: [validators.required('Şifreyi tekrar girin.'), validators.sameAs(() => form.password, 'Şifreler eşleşmiyor.')],
  terms: [validators.checked('Üyelik için kullanım koşullarını onaylamanız gerekir.')]
})
const loading = ref(false)
const failure = ref('')
const strength = computed(() => {
  const p = form.password
  let score = 0
  if (p.length >= 8) score++
  if (/[A-ZÇĞİÖŞÜ]/.test(p) && /[a-zçğıöşü]/.test(p)) score++
  if (/\d/.test(p)) score++
  if (/[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ]/.test(p)) score++
  return score
})
async function submit(): Promise<void> {
  failure.value = ''
  if (!validate()) return
  loading.value = true
  try {
    await auth.register({ email: form.email.trim(), password: form.password, firstName: form.firstName.trim(), lastName: form.lastName.trim(), phone: form.phone.replace(/\s/g, '') })
    toast.success('Üyeliğiniz oluşturuldu. Hoş geldiniz! 100 puan hesabınıza eklendi.')
    const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') ? route.query.redirect : '/hesabim'
    await navigateTo(redirect)
  } catch (err) {
    failure.value = authErrorMessageOf(err)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="rf">
    <h1>Üye ol</h1>
    <p class="muted">Üyelere özel kampanyalardan yararlanın, seyahatlerinizi tek yerden yönetin.</p>
    <form class="rf__form" novalidate @submit.prevent="submit">
      <p v-if="failure" class="rf__fail" role="alert">{{ failure }}</p>
      <div class="rf__two">
        <FormField label="Ad" for="reg-first" :error="errors.firstName" required><BaseInput id="reg-first" v-model="form.firstName" autocomplete="given-name" :invalid="!!errors.firstName" @blur="validateField('firstName')" /></FormField>
        <FormField label="Soyad" for="reg-last" :error="errors.lastName" required><BaseInput id="reg-last" v-model="form.lastName" autocomplete="family-name" :invalid="!!errors.lastName" @blur="validateField('lastName')" /></FormField>
      </div>
      <FormField label="E-posta" for="reg-email" :error="errors.email" required><BaseInput id="reg-email" v-model="form.email" type="email" autocomplete="email" icon="mail" :invalid="!!errors.email" @blur="validateField('email')" /></FormField>
      <FormField label="Cep telefonu" for="reg-phone" :error="errors.phone" hint="05XX XXX XX XX" required><BaseInput id="reg-phone" v-model="form.phone" type="tel" inputmode="tel" autocomplete="tel" icon="phone" :invalid="!!errors.phone" @blur="validateField('phone')" /></FormField>
      <FormField label="Şifre" for="reg-pass" :error="errors.password" hint="En az 8 karakter, harf ve rakam" required>
        <BaseInput id="reg-pass" v-model="form.password" type="password" autocomplete="new-password" icon="lock" :invalid="!!errors.password" @blur="validateField('password')" />
      </FormField>
      <div v-if="form.password" class="rf__meter" :data-score="strength" aria-hidden="true"><span v-for="i in 4" :key="i" :class="{ on: i <= strength }" /></div>
      <FormField label="Şifre tekrar" for="reg-pass2" :error="errors.passwordAgain" required><BaseInput id="reg-pass2" v-model="form.passwordAgain" type="password" autocomplete="new-password" icon="lock" :invalid="!!errors.passwordAgain" @blur="validateField('passwordAgain')" /></FormField>
      <div>
        <BaseCheckbox v-model="form.terms" :invalid="!!errors.terms"><NuxtLink to="/kullanim-kosullari" target="_blank" class="rf__link">Kullanım koşullarını</NuxtLink> ve <NuxtLink to="/gizlilik-politikasi" target="_blank" class="rf__link">gizlilik politikasını</NuxtLink> okudum, kabul ediyorum.</BaseCheckbox>
        <p v-if="errors.terms" class="rf__err">{{ errors.terms }}</p>
      </div>
      <BaseButton type="submit" size="lg" block :loading="loading">Üye ol</BaseButton>
    </form>
    <p class="rf__foot">Zaten üye misiniz? <NuxtLink :to="{ path: '/giris', query: route.query }" class="rf__link">Giriş yapın</NuxtLink></p>
  </div>
</template>

<style scoped>
.rf { display: flex; flex-direction: column; gap: 8px; }
.rf h1 { font-size: 26px; }
.rf__form { display: flex; flex-direction: column; gap: 14px; margin-top: 14px; }
.rf__two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.rf__fail { background: var(--c-danger-light); color: var(--c-danger); padding: 10px 12px; border-radius: var(--radius-sm); font-size: 14px; }
.rf__meter { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; margin-top: -6px; }
.rf__meter span { height: 4px; border-radius: 4px; background: var(--c-border); }
.rf__meter[data-score='1'] .on { background: var(--c-danger); }
.rf__meter[data-score='2'] .on { background: var(--c-warning); }
.rf__meter[data-score='3'] .on, .rf__meter[data-score='4'] .on { background: var(--c-success); }
.rf__link { color: var(--c-purple); font-weight: 600; }
.rf__err { color: var(--c-danger); font-size: 12.5px; margin-top: 6px; }
.rf__foot { text-align: center; margin-top: 12px; font-size: 14px; }
@media (max-width: 575px) { .rf__two { grid-template-columns: 1fr; } }
</style>
