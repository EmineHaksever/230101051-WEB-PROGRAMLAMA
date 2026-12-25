<script setup lang="ts">
// SAYFA: Şifremi unuttum (CSR, auth layout, guest middleware). Firebase şifre sıfırlama e-postası gönderir (demo modunda benzetim).
definePageMeta({ layout: 'auth', middleware: 'guest' })
useSeoMeta({ title: 'Şifremi unuttum', robots: 'noindex' })
const auth = useAuthStore()
const form = reactive({ email: '' })
const { errors, validate, validateField } = useFormValidation(form, { email: [validators.required('E-posta adresinizi girin.'), validators.email()] })
const loading = ref(false)
const sent = ref(false)
const failure = ref('')
async function submit(): Promise<void> {
  failure.value = ''
  if (!validate()) return
  loading.value = true
  try {
    await auth.resetPassword(form.email.trim())
    sent.value = true
  } catch (err) {
    failure.value = authErrorMessageOf(err)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="fp">
    <template v-if="!sent">
      <h1>Şifremi unuttum</h1>
      <p class="muted">Üye olduğunuz e-posta adresini yazın; şifrenizi yenilemeniz için bir bağlantı gönderelim.</p>
      <form class="fp__form" novalidate @submit.prevent="submit">
        <p v-if="failure" class="fp__fail" role="alert">{{ failure }}</p>
        <FormField label="E-posta" for="reset-email" :error="errors.email" required><BaseInput id="reset-email" v-model="form.email" type="email" autocomplete="email" icon="mail" :invalid="!!errors.email" @blur="validateField('email')" /></FormField>
        <BaseButton type="submit" size="lg" block :loading="loading">Bağlantı gönder</BaseButton>
      </form>
    </template>
    <EmptyState v-else icon="mail" title="E-postanızı kontrol edin" :text="auth.mode === 'demo' ? 'Demo modunda gerçek e-posta gönderilmez. Firebase ayarlandığında bu adım gerçek sıfırlama e-postası yollar.' : `${form.email} adresine şifre yenileme bağlantısı gönderdik.`" action-label="Giriş sayfasına dön" action-to="/giris" />
    <p v-if="!sent" class="fp__foot"><NuxtLink to="/giris">Giriş sayfasına dön</NuxtLink></p>
  </div>
</template>

<style scoped>
.fp { display: flex; flex-direction: column; gap: 8px; }
.fp h1 { font-size: 26px; }
.fp__form { display: flex; flex-direction: column; gap: 14px; margin-top: 14px; }
.fp__fail { background: var(--c-danger-light); color: var(--c-danger); padding: 10px 12px; border-radius: var(--radius-sm); font-size: 14px; }
.fp__foot { text-align: center; margin-top: 12px; font-size: 14px; color: var(--c-purple); font-weight: 600; }
</style>
