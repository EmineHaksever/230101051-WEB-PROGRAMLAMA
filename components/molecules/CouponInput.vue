<script setup lang="ts">
// MOLEKÜL: İndirim kodu girişi. Kodu dışarı yayar; sonucu (hata metni ya da uygulanan kod) prop olarak alır.
withDefaults(defineProps<{ applied?: string; error?: string; loading?: boolean }>(), { applied: '', error: '', loading: false })
const emit = defineEmits<{ apply: [code: string]; remove: [] }>()
const code = ref('')
function submit(): void {
  if (code.value.trim()) emit('apply', code.value.trim().toUpperCase())
}
</script>

<template>
  <div class="coupon">
    <div v-if="applied" class="coupon__ok">
      <span><BaseIcon name="ticket" :size="18" /><strong>{{ applied }}</strong> uygulandı</span>
      <button type="button" @click="$emit('remove')">Kaldır</button>
    </div>
    <form v-else class="coupon__form" @submit.prevent="submit">
      <label for="coupon-code" class="sr-only">İndirim kodu</label>
      <BaseInput id="coupon-code" v-model="code" placeholder="İndirim kodu" icon="ticket" :invalid="!!error" />
      <BaseButton type="submit" variant="secondary" :loading="loading">Uygula</BaseButton>
    </form>
    <p v-if="error && !applied" class="coupon__err" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
.coupon__form { display: flex; gap: 8px; }
.coupon__form > :first-child { flex: 1; }
.coupon__ok { display: flex; justify-content: space-between; align-items: center; padding: 10px 12px; border-radius: var(--radius-sm); background: var(--c-success-light); color: var(--c-success); font-size: 14px; }
.coupon__ok span { display: inline-flex; align-items: center; gap: 6px; }
.coupon__ok button { border: 0; background: none; color: var(--c-danger); font-weight: 600; }
.coupon__err { color: var(--c-danger); font-size: 12.5px; margin-top: 6px; }
</style>
