<script setup lang="ts">
// SAYFA: Davetiye Gönder sekmesi (CSR). Sunucudan e-posta gönderilmez: üyelik bağlantısı kopyalanır ya da kullanıcının
// kendi e-posta uygulaması hazır metinle açılır.
useSeoMeta({ title: 'Davetiye Gönder', robots: 'noindex' })
const auth = useAuthStore()
const toast = useToast()
const link = ref('')
onMounted(() => { link.value = `${window.location.origin}/uye-ol` })
const form = reactive({ email: '' })
const { errors, validate, validateField } = useFormValidation(form, { email: [validators.required('E-posta adresi girin.'), validators.email()] })

async function copy(): Promise<void> {
  try {
    await navigator.clipboard.writeText(link.value)
    toast.success('Davet bağlantısı kopyalandı.')
  } catch {
    toast.info('Bağlantı kopyalanamadı; kutudan seçip kopyalayabilirsiniz.')
  }
}
function send(): void {
  if (!validate()) return
  const body = `Merhaba, seni Turna Klon ders projesine davet ediyorum: ${link.value}\n\n${auth.displayName}`
  window.location.href = `mailto:${encodeURIComponent(form.email.trim())}?subject=${encodeURIComponent('Turna Klon daveti')}&body=${encodeURIComponent(body)}`
}
</script>

<template>
  <div class="acc">
    <AccountTabs />
    <section class="acc__card dv">
      <h2>Arkadaşını Davet Et</h2>
      <p>Üyelik bağlantısını paylaşın ya da davetiyeyi kendi e-posta uygulamanızdan gönderin.</p>
      <div class="dv__row">
        <BaseOutlinedInput :model-value="link" label="Davet bağlantısı" disabled />
        <BaseButton variant="outline" icon="copy" @click="copy">Kopyala</BaseButton>
      </div>
      <form class="dv__row" novalidate @submit.prevent="send">
        <div>
          <BaseOutlinedInput v-model="form.email" label="Arkadaşınızın e-postası" type="email" autocomplete="off" :invalid="!!errors.email" @blur="form.email && validateField('email')" />
          <p v-if="errors.email" class="dv__err" role="alert">{{ errors.email }}</p>
        </div>
        <BaseButton type="submit" icon="send">Davetiye Gönder</BaseButton>
      </form>
    </section>
  </div>
</template>

<style scoped>
.dv > p { margin-top: 6px; font-size: 14px; color: var(--c-text-soft); }
.dv__row { display: grid; grid-template-columns: minmax(0, 1fr) 190px; gap: 12px; align-items: start; margin-top: 20px; }
.dv__row > .btn { height: 56px; }
.dv__err { margin-top: 4px; font-size: 12px; color: var(--c-danger); }
@media (max-width: 575px) { .dv__row { grid-template-columns: minmax(0, 1fr); } .dv__row > .btn { height: 48px; } }
</style>
