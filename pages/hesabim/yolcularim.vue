<script setup lang="ts">
// SAYFA: Yolcularım (CSR). Ödeme adımında "Yolcu Listeme Ekle" ile bu tarayıcıya kaydedilen yolcular (pages/odeme).
// Kimlik numarası o listede tutulmaz.
import type { Passenger } from '~/types'

const KEY = 'turna-nuxt:saved-passengers'
useSeoMeta({ title: 'Yolcularım', robots: 'noindex' })
const toast = useToast()
const list = ref<Passenger[]>([])
const loaded = ref(false)
onMounted(() => {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    if (Array.isArray(raw)) list.value = raw as Passenger[]
  } catch { /* bozuk ya da kapalı depolama: boş liste */ }
  loaded.value = true
})
function remove(index: number): void {
  const next = list.value.filter((_, i) => i !== index)
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
    list.value = next
    toast.info('Yolcu listeden silindi.')
  } catch {
    toast.error('Yolcu silinemedi.')
  }
}
const detail = (p: Passenger): string => [p.gender === 'kadin' ? 'Kadın' : p.gender === 'erkek' ? 'Erkek' : '', formatDate(p.birthDate)].filter(Boolean).join(' · ')
</script>

<template>
  <div class="acc">
    <header class="acc__head">
      <h1>Yolcularım</h1>
      <p class="muted">Rezervasyonda "Yolcu Listeme Ekle" dediğiniz kişiler bu tarayıcıda saklanır.</p>
    </header>
    <section class="acc__card">
      <EmptyState v-if="loaded && !list.length" icon="passengers" title="Kayıtlı yolcunuz yok" text="Yolcu bilgilerini girerken Yolcu Listeme Ekle kutusunu işaretleyin." action-label="Uçak bileti ara" action-to="/ucak-bileti" />
      <ul v-else class="yl">
        <li v-for="(p, i) in list" :key="i">
          <BaseIcon name="account" :size="24" />
          <div><strong>{{ p.firstName }} {{ p.lastName }}</strong><span>{{ detail(p) }}</span></div>
          <button type="button" :aria-label="`${p.firstName} ${p.lastName} yolcusunu sil`" @click="remove(i)"><BaseIcon name="trash" :size="20" /></button>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.yl li { display: flex; align-items: center; gap: 14px; padding: 14px 0; }
.yl li + li { border-top: 1px solid var(--c-border); }
.yl li > .icon { color: var(--c-primary); }
.yl div { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.yl strong { font-weight: 500; }
.yl span { font-size: 13px; color: var(--c-text-soft); }
.yl button { display: grid; place-items: center; width: 40px; height: 40px; border: 0; border-radius: 8px; background: none; color: var(--c-danger); }
.yl button:hover { background: var(--c-danger-light); }
</style>
