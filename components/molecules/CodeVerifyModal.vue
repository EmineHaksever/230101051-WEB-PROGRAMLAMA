<script setup lang="ts">
// MOLEKÜL: Kod ile doğrulama penceresi (benzetim). Gerçek SMS/e-posta gönderilmediği için üretilen kod pencerede yazar.
const props = defineProps<{ open: boolean; title: string; target: string }>()
const emit = defineEmits<{ close: []; verified: [] }>()
const code = ref('')
const typed = ref('')
const error = ref('')
function renew(): void {
  code.value = String(100000 + Math.floor(Math.random() * 900000))
  typed.value = ''
  error.value = ''
}
watch(() => props.open, (open) => { if (open) renew() })
const input = computed({ get: () => typed.value, set: (v: string) => { typed.value = v.replace(/\D/g, '').slice(0, 6); error.value = '' } })
function submit(): void {
  if (typed.value.length < 6) { error.value = '6 haneli kodu yazın.'; return }
  if (typed.value !== code.value) { error.value = 'Kod hatalı. Yeniden deneyin.'; return }
  emit('verified')
}
</script>

<template>
  <ModalShell :open="open" :title="title" width="420px" @close="emit('close')">
    <form class="cv" novalidate @submit.prevent="submit">
      <p><strong>{{ target }}</strong> için doğrulama kodunu girin.</p>
      <p class="cv__demo"><BaseIcon name="info" :size="18" /><span>Bu projede mesaj gönderilmez. Demo kodunuz: <b>{{ code }}</b></span></p>
      <div>
        <BaseOutlinedInput v-model="input" label="Doğrulama kodu" type="tel" autocomplete="one-time-code" :maxlength="6" :invalid="!!error" />
        <p v-if="error" class="cv__err" role="alert">{{ error }}</p>
      </div>
      <BaseButton type="submit">Doğrula</BaseButton>
      <button type="button" class="cv__again" @click="renew">Yeni kod oluştur</button>
    </form>
  </ModalShell>
</template>

<style scoped>
.cv { display: grid; gap: 16px; padding-top: 4px; }
.cv__demo { display: flex; gap: 8px; padding: 10px 12px; border-radius: 8px; background: #f2f2f9; font-size: 14px; color: var(--c-primary); }
.cv__demo b { letter-spacing: 1px; }
.cv__err { margin-top: 4px; font-size: 12px; color: var(--c-danger); }
.cv__again { justify-self: center; border: 0; background: none; color: var(--c-primary); font-size: 14px; font-weight: 500; }
</style>
