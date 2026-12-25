<script setup lang="ts">
// MOLEKÜL: Geri sayım kutusu (gün · saat · dakika · saniye). Saat yalnızca tarayıcıda işler;
// sunucu çıktısında tireler görünür, böylece hydration uyuşmazlığı olmaz.
const props = defineProps<{ until: string; title?: string }>()
const now = ref<number | null>(null)
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  now.value = Date.now()
  timer = setInterval(() => { now.value = Date.now() }, 1000)
})
onBeforeUnmount(() => clearInterval(timer))
const parts = computed(() => {
  if (now.value === null) return null
  // Kampanya son günün sonunda (İstanbul saatiyle 23:59:59) biter
  const end = new Date(`${props.until}T23:59:59+03:00`).getTime()
  let s = Math.max(0, Math.floor((end - now.value) / 1000))
  const d = Math.floor(s / 86400); s -= d * 86400
  const h = Math.floor(s / 3600); s -= h * 3600
  const m = Math.floor(s / 60)
  return [d, h, m, s - m * 60]
})
const labels = ['Gün', 'Saat', 'Dakika', 'Saniye']
</script>

<template>
  <div class="cd">
    <p v-if="title" class="cd__title">{{ title }}</p>
    <div class="cd__box" role="timer" aria-live="off">
      <template v-for="(l, i) in labels" :key="l">
        <span v-if="i" class="cd__sep">:</span>
        <span class="cd__cell"><strong>{{ parts ? String(parts[i]).padStart(2, '0') : '--' }}</strong><small>{{ l }}</small></span>
      </template>
    </div>
  </div>
</template>

<style scoped>
.cd__title { font-size: 16px; font-weight: 600; margin-bottom: 10px; color: var(--c-text); }
.cd__box { display: flex; align-items: center; justify-content: space-around; border: 1px solid #f5c6cb; background: #fff7f8; border-radius: 12px; padding: 10px 14px; }
.cd__cell { display: flex; flex-direction: column; align-items: center; min-width: 52px; }
.cd__cell strong { font-size: 20px; color: var(--c-danger); font-weight: 600; }
.cd__cell small { font-size: 11px; color: #8c8ca1; }
.cd__sep { color: var(--c-danger); font-weight: 700; }
</style>
