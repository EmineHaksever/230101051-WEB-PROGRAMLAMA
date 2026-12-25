<script setup lang="ts">
// ORGANİZMA: Header'daki "Puan" düğmesi ve açılır kutusu (turna.com düzeni). Kırmızı "1" rozeti kutu bir kez açılınca
// kaybolur (tarayıcıda hatırlanır). Kutuda üç adım ve "Yeni kart puanı sorgula" (Kart Puan sayfası) bağlantısı.
import type { IconName } from '~/utils/icons'

const open = ref(false)
const seen = ref(false)
const root = ref<HTMLElement | null>(null)
const route = useRoute()
const steps: Array<{ icon: IconName; title: string; text: string }> = [
  { icon: 'cardFilled', title: 'Puan sorgulayın', text: 'Kartınızda biriken puanlarınızı kolayca öğrenin.' },
  { icon: 'coins', title: 'Hesabınıza aktarın', text: 'Kartınızdaki puanlar hesabınıza birebir aktarılır.' },
  { icon: 'plane', title: 'Seyahate dönüştürün', text: 'Puanlarınızı kullanarak seyahatinizi avantajlı planlayın.' }
]
function toggle(): void {
  open.value = !open.value
  if (!seen.value) {
    seen.value = true
    try { localStorage.setItem('turna-nuxt:points-seen', '1') } catch { /* gizli sekme */ }
  }
}
function onOutside(e: MouseEvent): void {
  if (open.value && root.value && !root.value.contains(e.target as Node)) open.value = false
}
function onKey(e: KeyboardEvent): void { if (e.key === 'Escape') open.value = false }
watch(() => route.fullPath, () => { open.value = false })
onMounted(() => {
  try { seen.value = localStorage.getItem('turna-nuxt:points-seen') === '1' } catch { seen.value = false }
  document.addEventListener('mousedown', onOutside)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onOutside)
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div ref="root" class="pp">
    <button type="button" class="pp__btn" :aria-expanded="open" aria-haspopup="true" @click="toggle"><BaseIcon name="chevronDoubleRight" :size="22" />Puan</button>
    <ClientOnly><span v-if="!seen" class="pp__dot" aria-hidden="true">1</span></ClientOnly>
    <Transition name="fade">
      <div v-if="open" class="pp__box" role="dialog" aria-label="Puan">
        <ul>
          <li v-for="s in steps" :key="s.title">
            <span class="pp__ico"><BaseIcon :name="s.icon" :size="28" /></span>
            <span class="pp__txt"><strong>{{ s.title }}</strong><small>{{ s.text }}</small></span>
          </li>
        </ul>
        <NuxtLink to="/kredi-karti-puanlari" class="pp__cta">Yeni kart puanı sorgula</NuxtLink>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
/* turna.com: düğme 44px #f2f2f9; kutu 448px, 10px köşe, 16px iç boşluk, 0 16px 50px gölge; ikon kutuları 48px */
.pp { position: relative; }
.pp__btn { display: inline-flex; align-items: center; gap: 2px; height: 44px; padding: 0 14px; border-radius: 10px; background: #f2f2f9; border: 1px solid var(--c-border); color: var(--c-primary); font-weight: 500; font-size: 16px; }
.pp__dot { position: absolute; top: -13px; right: -12px; width: 20px; height: 20px; border-radius: 50%; background: #e7000b; color: #fff; font-size: 12px; display: grid; place-items: center; pointer-events: none; }
.pp__box { position: absolute; top: calc(100% + 8px); right: 0; z-index: 60; width: 448px; padding: 16px; background: #fff; border-radius: 10px; box-shadow: 0 16px 50px 2px rgba(20, 20, 20, 0.2); display: flex; flex-direction: column; gap: 24px; }
.pp__box ul { display: flex; flex-direction: column; }
.pp__box li { display: flex; align-items: flex-start; gap: 16px; padding: 16px 0; }
.pp__box li:first-child { padding-top: 0; }
.pp__box li + li { border-top: 1px solid var(--c-border); }
.pp__ico { width: 48px; height: 48px; flex-shrink: 0; border-radius: 10px; background: var(--c-bg-soft); display: grid; place-items: center; color: var(--c-primary); }
.pp__txt { display: flex; flex-direction: column; }
.pp__txt strong { font-size: 16px; line-height: 24px; font-weight: 500; color: var(--c-text); }
.pp__txt small { font-size: 14px; line-height: 20px; color: var(--c-text-soft); }
.pp__cta { display: grid; place-items: center; height: 56px; border-radius: 10px; background: var(--c-primary); color: #fff; font-size: 16px; font-weight: 500; }
.pp__cta:hover { background: var(--c-primary-dark); }
@media (max-width: 767px) { .pp__box { position: fixed; top: 72px; left: 16px; right: 16px; width: auto; } .pp__btn { height: 36px; padding: 0 10px; font-size: 14px; } }
</style>
