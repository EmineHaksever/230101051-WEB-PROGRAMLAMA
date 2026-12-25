<script setup lang="ts">
// SAYFA: Giriş (CSR, auth layout, guest middleware). E-posta + şifre ile Firebase Auth (ya da demo) girişi.
definePageMeta({ layout: 'auth', middleware: 'guest' })
useSeoMeta({ title: 'Giriş yap', robots: 'noindex' })
const auth = useAuthStore()
const route = useRoute()
const toast = useToast()
const form = reactive({ email: '', password: '' })
const { errors, validate, validateField } = useFormValidation(form, {
  email: [validators.required('E-posta adresinizi girin.'), validators.email()],
  password: [validators.required('Şifrenizi girin.'), validators.minLength(6, 'Şifre en az 6 karakterdir.')]
})
const loading = ref(false)
const failure = ref('')
async function submit(): Promise<void> {
  failure.value = ''
  if (!validate()) return
  loading.value = true
  try {
    await auth.login(form.email, form.password)
    toast.success(`Hoş geldiniz, ${auth.displayName}!`)
    const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') ? route.query.redirect : '/hesabim'
    await navigateTo(redirect)
  } catch (err) {
    failure.value = authErrorMessageOf(err)
  } finally {
    loading.value = false
  }
}
function fillDemo(): void {
  form.email = 'test@turnaklon.com'
  form.password = 'Test1234'
}
</script>

<template>
  <div class="af">
    <h1>Giriş yap</h1>
    <p class="muted">Seyahatlerinizi, favorilerinizi ve puanlarınızı görmek için giriş yapın.</p>
    <form class="af__form" novalidate @submit.prevent="submit">
      <p v-if="failure" class="af__fail" role="alert">{{ failure }}</p>
      <FormField label="E-posta" for="login-email" :error="errors.email" required>
        <BaseInput id="login-email" v-model="form.email" type="email" autocomplete="email" icon="mail" :invalid="!!errors.email" @blur="validateField('email')" />
      </FormField>
      <FormField label="Şifre" for="login-password" :error="errors.password" required>
        <BaseInput id="login-password" v-model="form.password" type="password" autocomplete="current-password" icon="lock" :invalid="!!errors.password" @blur="validateField('password')" />
      </FormField>
      <div class="af__row">
        <NuxtLink to="/sifremi-unuttum" class="af__link">Şifremi unuttum</NuxtLink>
      </div>
      <BaseButton type="submit" size="lg" block :loading="loading">Giriş yap</BaseButton>
    </form>
    <p class="af__foot">Hesabınız yok mu? <NuxtLink :to="{ path: '/uye-ol', query: route.query }" class="af__link">Hemen üye olun</NuxtLink></p>
    <div v-if="auth.mode === 'demo'" class="af__demo">
      <p><strong>Demo hesabı:</strong> test@turnaklon.com · Test1234</p>
      <BaseButton size="sm" variant="secondary" @click="fillDemo">Bilgileri doldur</BaseButton>
    </div>
  </div>
</template>

<style scoped>
.af { display: flex; flex-direction: column; gap: 8px; }
.af h1 { font-size: 26px; }
.af__form { display: flex; flex-direction: column; gap: 14px; margin-top: 14px; }
.af__fail { background: var(--c-danger-light); color: var(--c-danger); padding: 10px 12px; border-radius: var(--radius-sm); font-size: 14px; }
.af__row { display: flex; justify-content: flex-end; align-items: center; }
.af__link { color: var(--c-purple); font-weight: 600; font-size: 14px; }
.af__foot { text-align: center; margin-top: 12px; font-size: 14px; }
.af__demo { margin-top: 12px; padding: 12px; border-radius: var(--radius-sm); background: var(--c-warning-light); font-size: 13px; display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }
</style>
