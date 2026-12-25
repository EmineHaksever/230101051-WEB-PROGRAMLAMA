<script setup lang="ts">
// ORGANİZMA: Giriş / Kayıt penceresi (turna.com düzeni). Header'daki "Giriş Yap" sayfadan ayrılmadan bu pencereyi açar;
// turna.com'daki gibi önce "Kayıt Ol" formu gelir, alttaki bağlantıyla "Giriş Yap" formuna geçilir (favori, yorum gibi
// işlemlerden açıldığında doğrudan giriş formu gelir). İki form da doğrulamalıdır.
// Google / Facebook / Apple düğmeleri görünüm içindir: demo projede sosyal giriş yoktur, basınca bilgi verilir.
const ui = useUiStore()
const auth = useAuthStore()
const toast = useToast()
const open = computed(() => ui.modal === 'login')
useScrollLock(open)
const mode = ref<'register' | 'login'>('login')
watch(open, (o) => {
  if (!o) return
  mode.value = ui.loginMode
  failure.value = ''
  clearLogin()
  clearReg()
})

// Giriş
const login = reactive({ email: '', password: '' })
const { errors: le, validate: validateLogin, validateField: vfLogin, clearErrors: clearLogin } = useFormValidation(login, {
  email: [validators.required('E-posta adresinizi girin.'), validators.email()],
  password: [validators.required('Şifrenizi girin.')]
})
// Kayıt
const reg = reactive({ firstName: '', lastName: '', email: '', password: '', passwordAgain: '', terms: false })
const { errors: re, validate: validateReg, validateField: vfReg, clearErrors: clearReg } = useFormValidation(reg, {
  firstName: [validators.required('Adınızı girin.'), validators.name(), validators.minLength(2)],
  lastName: [validators.required('Soyadınızı girin.'), validators.name(), validators.minLength(2)],
  email: [validators.required('E-posta adresinizi girin.'), validators.email()],
  password: [validators.required('Bir şifre belirleyin.'), validators.password()],
  passwordAgain: [validators.required('Şifreyi tekrar girin.'), validators.sameAs(() => reg.password, 'Şifreler eşleşmiyor.')],
  terms: [validators.checked('Devam etmek için onaylayın.')]
})
const loading = ref(false)
const failure = ref('')

async function finish(message: string): Promise<void> {
  toast.success(message)
  const redirect = ui.loginRedirect
  ui.closeModal()
  if (redirect) await navigateTo(redirect)
}
async function submitLogin(): Promise<void> {
  failure.value = ''
  if (!validateLogin()) return
  loading.value = true
  try {
    await auth.login(login.email, login.password)
    login.password = ''
    await finish(`Hoş geldiniz, ${auth.displayName}!`)
  } catch (err) {
    failure.value = authErrorMessageOf(err)
  } finally {
    loading.value = false
  }
}
async function submitRegister(): Promise<void> {
  failure.value = ''
  if (!validateReg()) return
  loading.value = true
  try {
    await auth.register({ firstName: reg.firstName.trim(), lastName: reg.lastName.trim(), email: reg.email.trim(), phone: '', password: reg.password })
    reg.password = ''
    reg.passwordAgain = ''
    await finish('Hesabınız oluşturuldu, hoş geldiniz!')
  } catch (err) {
    failure.value = authErrorMessageOf(err)
  } finally {
    loading.value = false
  }
}
function switchTo(m: 'register' | 'login'): void {
  mode.value = m
  failure.value = ''
}
function social(name: string): void {
  toast.info(`${name} ile giriş bu demo projede yoktur; e-posta ile devam edebilirsiniz.`)
}
</script>

<template>
  <ModalShell :open="open" :title="mode === 'login' ? 'Giriş Yap' : 'Kayıt Ol'" width="384px" plain @close="ui.closeModal()">
    <div class="au">
      <div class="au__head">
        <h2>{{ mode === 'login' ? 'Giriş Yap' : 'Kayıt Ol' }}</h2>
        <p>{{ mode === 'login' ? 'Hesabınıza giriş yapın' : 'Yeni hesap oluşturun' }}</p>
      </div>
      <p v-if="failure" class="au__fail" role="alert">{{ failure }}</p>

      <form v-if="mode === 'login'" class="au__form" novalidate @submit.prevent="submitLogin">
        <div class="au__fields">
          <div><BaseOutlinedInput v-model="login.email" label="E-posta adresiniz" type="email" autocomplete="email" :invalid="!!le.email" @blur="vfLogin('email')" /><p v-if="le.email" class="au__err">{{ le.email }}</p></div>
          <div class="au__pw">
            <BaseOutlinedInput v-model="login.password" label="Şifre" type="password" autocomplete="current-password" :invalid="!!le.password" @blur="vfLogin('password')" /><p v-if="le.password" class="au__err">{{ le.password }}</p>
            <NuxtLink to="/sifremi-unuttum" class="au__forgot" @click="ui.closeModal()">Şifremi Unuttum</NuxtLink>
          </div>
          <button type="submit" class="au__btn" :disabled="loading">{{ loading ? 'Giriş yapılıyor…' : 'Giriş Yap' }}</button>
        </div>
      </form>

      <form v-else class="au__form" novalidate @submit.prevent="submitRegister">
        <div class="au__row">
          <div><BaseOutlinedInput v-model="reg.firstName" label="Ad" autocomplete="given-name" :invalid="!!re.firstName" @blur="vfReg('firstName')" /><p v-if="re.firstName" class="au__err">{{ re.firstName }}</p></div>
          <div><BaseOutlinedInput v-model="reg.lastName" label="Soyad" autocomplete="family-name" :invalid="!!re.lastName" @blur="vfReg('lastName')" /><p v-if="re.lastName" class="au__err">{{ re.lastName }}</p></div>
        </div>
        <div><BaseOutlinedInput v-model="reg.email" label="E-posta adresiniz" type="email" autocomplete="email" :invalid="!!re.email" @blur="vfReg('email')" /><p v-if="re.email" class="au__err">{{ re.email }}</p></div>
        <div class="au__row au__row--pw">
          <div><BaseOutlinedInput v-model="reg.password" label="Şifre" type="password" autocomplete="new-password" :invalid="!!re.password" @blur="vfReg('password')" /></div>
          <div><BaseOutlinedInput v-model="reg.passwordAgain" label="Şifre Tekrar" type="password" autocomplete="new-password" :invalid="!!re.passwordAgain" @blur="vfReg('passwordAgain')" /></div>
        </div>
        <p v-if="re.password || re.passwordAgain" class="au__err">{{ re.password || re.passwordAgain }}</p>
        <BaseCheckbox v-model="reg.terms" :invalid="!!re.terms" class="au__terms">
          Kişisel verileriniz <NuxtLink to="/gizlilik-politikasi" target="_blank">Aydınlatma Metni</NuxtLink> kapsamında işlenmektedir. Kayıt Ol butonuna tıkladığınızda <NuxtLink to="/kullanim-kosullari" target="_blank">Kullanım Koşulları</NuxtLink>'nı kabul ettiğinizi onaylamış olursunuz.
        </BaseCheckbox>
        <p v-if="re.terms" class="au__err">{{ re.terms }}</p>
        <button type="submit" class="au__btn" :disabled="loading">{{ loading ? 'Hesap oluşturuluyor…' : 'Kayıt Ol' }}</button>
      </form>

      <div class="au__or"><span>veya</span></div>
      <div class="au__social">
        <button type="button" @click="social('Google')"><BaseIcon name="google" :size="22" class="au__g" />Google ile giriş yap</button>
        <button type="button" @click="social('Facebook')"><BaseIcon name="facebook" :size="24" class="au__f" />Facebook ile giriş yap</button>
        <button type="button" @click="social('Apple')"><BaseIcon name="apple" :size="24" />Apple ile Devam Et</button>
      </div>
      <p class="au__switch">
        <template v-if="mode === 'login'">Hesabınız yok mu? <button type="button" @click="switchTo('register')">Kayıt Ol</button></template>
        <template v-else>Zaten hesabınız var mı? <button type="button" @click="switchTo('login')">Giriş Yap</button></template>
      </p>
      <p v-if="auth.mode === 'demo' && mode === 'login'" class="au__demo">Demo hesabı: test@turnaklon.com · Test1234</p>
    </div>
  </ModalShell>
</template>

<style scoped>
/* turna.com: 384px kutu; başlık 24px/600, alt yazı 16px gri; kutular 56px, aralar 16px; düğmeler 50px */
.au { display: flex; flex-direction: column; gap: 20px; padding-top: 24px; }
.au__head { display: flex; flex-direction: column; gap: 8px; }
.au__head h2 { font-size: 24px; line-height: 32px; font-weight: 600; color: var(--c-text); }
.au__head p { font-size: 16px; color: var(--c-text-soft); }
.au__fail { background: var(--c-danger-light); color: var(--c-danger); padding: 10px 12px; border-radius: 8px; font-size: 14px; }
.au__form, .au__fields { display: flex; flex-direction: column; gap: 16px; }
.au__row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.au__row--pw { gap: 16px; }
.au__pw { display: flex; flex-direction: column; gap: 12px; }
.au__forgot { align-self: flex-end; font-size: 14px; font-weight: 500; color: var(--c-text); }
.au__forgot:hover { color: var(--c-primary); }
.au__err { margin-top: 4px; font-size: 13px; color: var(--c-danger); }
.au__terms { font-size: 14px; line-height: 20px; color: var(--c-text); }
.au__terms a { color: var(--c-primary); }
.au__btn { height: 50px; border: 0; border-radius: 10px; background: var(--c-primary); color: #fff; font-size: 16px; font-weight: 500; box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05); }
.au__btn:hover:not(:disabled) { background: var(--c-primary-dark); }
.au__btn:disabled { opacity: 0.7; }
.au__or { display: flex; align-items: center; gap: 8px; font-size: 16px; color: var(--c-text); }
.au__or::before, .au__or::after { content: ''; flex: 1; height: 1px; background: var(--c-border); }
.au__or span { padding: 0 8px; }
.au__social { display: flex; flex-direction: column; gap: 12px; }
.au__social button { height: 50px; display: flex; align-items: center; justify-content: center; gap: 8px; border: 1px solid var(--c-border); border-radius: 12px; background: #fff; font-size: 16px; font-weight: 500; color: var(--c-text); }
.au__social button:hover { background: var(--c-bg-soft); }
.au__g { color: #4285f4; }
.au__f { color: #1877f2; }
.au__switch { display: flex; justify-content: center; gap: 8px; font-size: 16px; color: var(--c-text); }
.au__switch button { border: 0; background: none; padding: 0; font-size: 16px; font-weight: 500; color: var(--c-primary); }
.au__demo { text-align: center; font-size: 12.5px; color: var(--c-text-muted); margin-top: -8px; }
</style>
