<script setup lang="ts">
// ORGANİZMA: Üst menü. Turna'daki gibi sayfa genişliğinde: solda menü düğmesi ve logo,
// sağda Rezervasyon Kontrol, Yardım, dil/para birimi, Puan, sepet ve Giriş Yap (ya da kullanıcı menüsü).
const ui = useUiStore()
const cart = useCartStore()
const auth = useAuthStore()
</script>

<template>
  <header class="hd">
    <div class="hd__bar">
      <div class="hd__left">
        <button type="button" class="hd__burger" :aria-label="ui.drawer === 'mobileMenu' ? 'Menüyü kapat' : 'Menüyü aç'" :aria-expanded="ui.drawer === 'mobileMenu'" @click="ui.toggleDrawer('mobileMenu')"><BaseIcon :name="ui.drawer === 'mobileMenu' ? 'close' : 'menu'" :size="26" /></button>
        <BaseLogo />
      </div>
      <nav class="hd__right" aria-label="Üst menü">
        <button type="button" class="hd__link hd__desk" @click="ui.openModal('bookingLookup')">Rezervasyon Kontrol</button>
        <NuxtLink to="/iletisim" class="hd__link hd__desk">Yardım</NuxtLink>
        <button type="button" class="hd__lang hd__desk" aria-label="Dil / Para Birimi: Türkçe, TRY" @click="ui.openModal('currency')">
          <BaseFlagTr class="hd__flag" />
          <span class="hd__cur">TRY</span>
        </button>
        <PointsPopover />
        <ClientOnly>
          <!-- turna.com'un header'ında sepet yok. Ödev mini sepeti istediği için simge yalnızca sepette ürün varken
               görünür; boş sepette header Turna'daki gibi kalır. Ürün eklenince mini sepet kendiliğinden açılır. -->
          <button v-if="cart.count" type="button" class="hd__cart" :aria-label="`Sepetim, ${cart.count} ürün`" @click="ui.toggleDrawer('miniCart')">
            <BaseIcon name="cart" :size="26" /><span class="hd__count">{{ cart.count }}</span>
          </button>
          <UserMenu v-if="auth.isLoggedIn" />
          <button v-else type="button" class="hd__login" @click="ui.openLogin('', 'register')">Giriş Yap</button>
          <template #fallback><span class="hd__placeholder" /></template>
        </ClientOnly>
      </nav>
    </div>
  </header>
</template>

<style scoped>
/* Ölçüler turna.com'dan alındı: 24px iç boşluk, 44px yüksek düğmeler, 16px yazı, aralar 20-24px */
.hd { position: sticky; top: 0; z-index: 50; background: #fff; border-bottom: 1px solid var(--c-border); }
.hd__bar { height: calc(var(--header-h) - 1px); display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 0 24px; min-width: 0; }
.hd__left { display: flex; align-items: center; gap: 24px; min-width: 0; }
.hd__burger { border: 0; background: none; padding: 0; width: 32px; height: 24px; color: var(--c-text); display: grid; place-items: center; flex: 0 0 auto; }
.hd__right { display: flex; align-items: center; gap: 20px; font-size: 16px; color: var(--c-text); min-width: 0; }
.hd__link { border: 0; background: none; padding: 0; font-size: 16px; line-height: 24px; color: var(--c-text); }
.hd__link:hover { color: var(--c-primary); }
.hd__lang { display: inline-flex; align-items: center; gap: 8px; line-height: 24px; border: 0; background: none; padding: 0; font-size: 16px; color: var(--c-text); }
.hd__lang::after { content: ''; order: 1; width: 1px; height: 24px; background: var(--c-border); }
.hd__lang .hd__flag { order: 0; }
.hd__flag { width: 24px; height: 24px; }
.hd__cur { order: 2; }
.hd__points { position: relative; display: inline-flex; align-items: center; gap: 2px; height: 44px; padding: 0 14px; border-radius: 10px; background: #f2f2f9; border: 1px solid var(--c-border); color: var(--c-primary); font-weight: 500; font-size: 16px; }
.hd__dot { position: absolute; top: -12px; right: -16px; width: 20px; height: 20px; border-radius: 50%; background: #e7000b; color: #fff; font-size: 12px; display: grid; place-items: center; font-weight: 400; }
.hd__cart { position: relative; border: 0; background: none; padding: 0; color: var(--c-text); display: grid; margin-left: 4px; flex: 0 0 auto; }
.hd__count { position: absolute; top: -6px; right: -8px; min-width: 18px; height: 18px; padding: 0 4px; border-radius: 9px; background: var(--c-primary); color: #fff; font-size: 11px; font-weight: 600; display: grid; place-items: center; }
.hd__login { display: inline-flex; align-items: center; height: 44px; padding: 0 24px; border-radius: 10px; border: 1px solid var(--c-primary); color: var(--c-primary); font-weight: 500; font-size: 16px; background: #fff; }
.hd__login:hover { background: #f2f2f9; }
.hd__placeholder { display: inline-block; width: 44px; height: 44px; }
@media (max-width: 1023px) { .hd__right { gap: 16px; } .hd__lang { display: none; } }
/* Mobilde turna.com gibi: logo solda, menü düğmesi en sağda; header 59px, taşma yok */
@media (max-width: 767px) {
  .hd__bar { height: 59px; padding: 0 16px; gap: 10px; }
  .hd__left { display: contents; }
  .hd__left :deep(.logo) { order: 0; min-width: 0; flex: 0 1 auto; }
  .hd__right { order: 1; margin-left: auto; gap: 10px; min-width: 0; flex: 0 1 auto; }
  .hd__burger { order: 2; margin-left: 2px; }
  .hd__desk { display: none !important; }
  .hd__login { height: 36px; padding: 0 14px; font-size: 14px; white-space: nowrap; }
  .hd__cart { margin-left: 0; }
  .hd__placeholder { width: 36px; height: 36px; }
}
</style>
