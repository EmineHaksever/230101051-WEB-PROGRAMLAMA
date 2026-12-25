<script setup lang="ts">
// ORGANİZMA: Header'daki menü düğmesiyle açılan menü (turna.com düzeni). İki görünümü var:
//  Masaüstü (>= 768px): header'ın hemen altından soldan kayan 244px'lik panel; gruplar ince çizgiyle ayrılır
//    (Uçak · Otel · Otobüs · Araç · Feribot | eSIM | Kampanyalar · Mobil Uygulama), arkası koyulaşır,
//    menü düğmesi X olur.
//  Mobil (< 768px): tam ekran menü; üstte logo ve X, gri zeminde Giriş Yap / Kayıt Ol (girişliyse hesap),
//    beyaz kartlarda ürünler, Yardım · Sıkça Sorulan Sorular · Hakkımızda ve "Tercihler" (Dil, Para Birimi).
// Ürün bağlantıları turna.com'daki gibi ürün sayfalarına gider (/ucak-bileti, /otel ...).
import type { ProductType } from '~/types'
import type { IconName } from '~/utils/icons'

const ui = useUiStore()
const auth = useAuthStore()
const route = useRoute()
const open = computed(() => ui.drawer === 'mobileMenu')
useScrollLock(open)
watch(() => route.fullPath, () => { if (open.value) ui.closeDrawer() })

// Panel header'ın altından başlar; üstte demo bandı olabileceği için yükseklik açılışta ölçülür
const top = ref(93)
watch(open, (v) => {
  if (!v) return
  const hd = document.querySelector('.hd')
  top.value = hd ? Math.max(0, Math.round(hd.getBoundingClientRect().bottom)) : 93
})
function onKey(e: KeyboardEvent): void {
  if (e.key === 'Escape' && open.value) ui.closeDrawer()
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

interface Item { label: string; to: string; icon: IconName }
const types: ProductType[] = ['flight', 'hotel', 'bus', 'car', 'ferry']
const products: Item[] = types.map((t) => ({ label: productTypeLabels[t], to: productLandingPaths[t], icon: productTypeIcons[t] }))
const desktopGroups: Item[][] = [
  products,
  [{ label: 'eSIM', to: '/esim', icon: 'sim' }],
  [{ label: 'Kampanyalar', to: '/kampanyalar', icon: 'tagFilled' }, { label: 'Mobil Uygulama', to: '/#uygulama', icon: 'phoneMobile' }]
]
const helpLinks: Item[] = [
  { label: 'Yardım', to: '/iletisim', icon: 'help' },
  { label: 'Sıkça Sorulan Sorular', to: '/sss', icon: 'faq' },
  { label: 'Hakkımızda', to: '/hakkimizda', icon: 'building' }
]
const logout = useLogout()
function onLogout(): Promise<void> {
  ui.closeDrawer()
  return logout()
}
</script>

<template>
  <Teleport to="body">
    <!-- Masaüstü paneli -->
    <Transition name="mn-fade"><div v-if="open" class="mn__bg" :style="{ top: `${top}px` }" aria-hidden="true" @click="ui.closeDrawer()" /></Transition>
    <Transition name="mn-slide">
      <nav v-if="open" class="mn" :style="{ top: `${top}px` }" aria-label="Ana menü">
        <div v-for="(g, i) in desktopGroups" :key="i" class="mn__group">
          <NuxtLink v-for="l in g" :key="l.label" :to="l.to" class="mn__item">
            <span class="mn__ico"><BaseIcon :name="l.icon" :size="24" /></span><span>{{ l.label }}</span>
          </NuxtLink>
        </div>
      </nav>
    </Transition>

    <!-- Mobil tam ekran menü -->
    <Transition name="mn-fade">
      <div v-if="open" class="mm" role="dialog" aria-modal="true" aria-label="Menü">
        <div class="mm__top">
          <BaseLogo />
          <button type="button" class="mm__x" aria-label="Menüyü kapat" @click="ui.closeDrawer()"><BaseIcon name="close" :size="26" /></button>
        </div>
        <div class="mm__body">
          <ClientOnly>
            <section v-if="auth.isLoggedIn" class="mm__sec">
              <span class="mm__h">Hesabım</span>
              <div class="mm__card">
                <UserMenuPanel :initials="auth.initials" :name="auth.displayName" :email="auth.user?.email" @navigate="ui.closeDrawer()" @logout="onLogout" />
              </div>
            </section>
            <section v-else class="mm__sec">
              <span class="mm__h">Giriş Yap</span>
              <div class="mm__btns">
                <NuxtLink to="/giris" class="mm__btn mm__btn--fill">Giriş Yap</NuxtLink>
                <NuxtLink to="/uye-ol" class="mm__btn">Kayıt Ol</NuxtLink>
              </div>
            </section>
          </ClientOnly>
          <div class="mm__card">
            <NuxtLink v-for="l in products" :key="l.label" :to="l.to" class="mm__row">
              <span class="mm__lbl"><BaseIcon :name="l.icon" :size="24" />{{ l.label }}</span><BaseIcon name="chevronRight" :size="20" class="mm__chev" />
            </NuxtLink>
          </div>
          <div class="mm__card">
            <NuxtLink v-for="l in helpLinks" :key="l.label" :to="l.to" class="mm__row">
              <span class="mm__lbl"><BaseIcon :name="l.icon" :size="24" />{{ l.label }}</span><BaseIcon name="chevronRight" :size="20" class="mm__chev" />
            </NuxtLink>
          </div>
          <section class="mm__sec">
            <span class="mm__h">Tercihler</span>
            <div class="mm__card">
              <div class="mm__row">
                <span class="mm__lbl"><BaseIcon name="info" :size="24" />Dil</span>
                <span class="mm__val"><BaseFlagTr class="mm__flag" />Türkçe</span>
              </div>
              <div class="mm__row">
                <span class="mm__lbl"><BaseIcon name="receipt" :size="24" />Para Birimi</span>
                <span class="mm__val">TRY</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* Masaüstü (turna.com): 244px genişlik, üst ve sağda 1px çizgi, 24px/12px iç boşluk; satırlar 51px, 10px köşe,
   üzerine gelince #f2f2f9; gruplar arasında 16px + 1px çizgi + 16px; arka plan %60 koyu */
.mn__bg { position: fixed; left: 0; right: 0; bottom: 0; z-index: 48; background: rgba(29, 30, 32, 0.6); }
.mn { position: fixed; left: 0; bottom: 0; z-index: 49; width: 244px; background: #fff; border-top: 1px solid var(--c-border); border-right: 1px solid var(--c-border); padding: 24px 12px; display: flex; flex-direction: column; gap: 16px; overflow-y: auto; }
.mn__group { display: flex; flex-direction: column; gap: 8px; }
.mn__group:not(:last-child) { padding-bottom: 16px; border-bottom: 1px solid var(--c-border); }
.mn__item { display: flex; align-items: center; gap: 16px; padding: 12px 8px; border-radius: 10px; font-size: 16px; line-height: 24px; font-weight: 500; color: var(--c-text); transition: background 0.15s; }
.mn__item:hover { background: #f2f2f9; }
.mn__ico { width: 30px; height: 27px; display: grid; place-items: center; }
.mn-slide-enter-active, .mn-slide-leave-active { transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1); }
.mn-slide-enter-from, .mn-slide-leave-to { transform: translateX(-100%); }
.mn-fade-enter-active, .mn-fade-leave-active { transition: opacity 0.3s ease; }
.mn-fade-enter-from, .mn-fade-leave-to { opacity: 0; }

/* Mobil (turna.com): tam ekran, 52px üst şerit, #f5f5f9 zemin 16px boşluk, beyaz kartlar 10px köşe, satırlar 48px */
.mm { display: none; }
@media (max-width: 767px) {
  .mn, .mn__bg { display: none; }
  .mm { display: flex; flex-direction: column; position: fixed; inset: 0; z-index: 95; background: #fff; }
  .mm__top { flex-shrink: 0; height: 52px; display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid var(--c-border); }
  .mm__top :deep(.logo) { transform: scale(0.8); transform-origin: left center; }
  .mm__x { border: 0; background: none; padding: 0; width: 30px; height: 27px; display: grid; place-items: center; color: var(--c-text); }
  .mm__body { flex: 1; overflow-y: auto; background: var(--c-bg-soft); padding: 16px; display: flex; flex-direction: column; gap: 24px; }
  .mm__sec { display: flex; flex-direction: column; gap: 16px; }
  .mm__h { font-size: 18px; line-height: 28px; font-weight: 500; color: var(--c-text); }
  .mm__btns { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .mm__btn { height: 44px; display: grid; place-items: center; border-radius: 10px; border: 1px solid var(--c-primary); background: #fff; color: var(--c-primary); font-size: 16px; font-weight: 500; }
  .mm__btn--fill { background: var(--c-primary); color: #fff; }
  .mm__card { background: #fff; border-radius: 10px; padding: 4px 16px; display: flex; flex-direction: column; }
  .mm__row { display: flex; align-items: center; justify-content: space-between; min-height: 48px; padding: 12px 0; }
  .mm__row + .mm__row { border-top: 1px solid var(--c-border); }
  .mm__lbl { display: flex; align-items: center; gap: 16px; font-size: 16px; line-height: 24px; font-weight: 500; color: var(--c-text); }
  .mm__lbl .icon { color: var(--c-primary); }
  .mm__chev { color: var(--c-text-muted); }
  .mm__val { display: inline-flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 500; }
  .mm__flag { width: 24px; height: 24px; }
}
</style>
