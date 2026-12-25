<script setup lang="ts">
// ORGANİZMA: Hesabım yan menüsü (account layout'unda, turna.com düzeni): baş harfler, üyelik rozeti, ad ve e-posta;
// altında ince çizgilerle ayrılan bağlantılar. Mobilde yatay kaydırmalı sekmelere dönüşür.
const auth = useAuthStore()
const route = useRoute()
const logout = useLogout()
const store = useDemoAccountStore()
onMounted(() => store.load())
// Rozet: e-posta ve telefon doğrulanınca "Normal" yerine "Onaylı" olur. Pencere doğrulama durumunu gösterir.
const open = ref(false)
const verifying = ref<'email' | 'phone' | ''>('')
const checks = computed(() => [
  { id: 'email' as const, label: 'E-posta', value: auth.user?.email ?? '', ok: store.emailVerified },
  { id: 'phone' as const, label: 'Telefon', value: auth.profile?.phone ?? '', ok: store.phoneVerified }
])
function onVerified(): void {
  if (!verifying.value) return
  store.markVerified(verifying.value, auth.profile?.phone)
  verifying.value = ''
  useToast().success('Doğrulama tamamlandı.')
}
// Davetiye sekmesi de "Hesabım" altındadır
function isActive(to: string): boolean {
  return to === '/hesabim' ? ['/hesabim', '/hesabim/davetiye'].includes(route.path.replace(/\/$/, '')) : route.path.startsWith(to)
}
</script>

<template>
  <aside class="asm">
    <div class="asm__user">
      <div class="asm__top">
        <BaseAvatar :initials="auth.initials" :size="44" class="asm__av" />
        <button type="button" class="asm__badge" :class="{ 'asm__badge--ok': store.fullyVerified }" aria-haspopup="dialog" title="Üyelik ve doğrulama durumu" @click="open = true"><BaseIcon :name="store.fullyVerified ? 'checkCircle' : 'sparkle'" :size="14" />{{ store.fullyVerified ? 'Onaylı' : 'Normal' }}</button>
      </div>
      <strong>{{ auth.displayName }}</strong>
      <span class="asm__mail" :title="auth.user?.email">{{ auth.user?.email }}</span>
    </div>
    <nav aria-label="Hesap menüsü">
      <NuxtLink v-for="l in accountSideLinks" :key="l.to" :to="l.to" :class="{ 'asm--on': isActive(l.to) }" :aria-current="isActive(l.to) ? 'page' : undefined"><BaseIcon :name="l.icon" :size="22" />{{ l.label }}</NuxtLink>
      <button type="button" class="asm__out" @click="logout"><BaseIcon name="logout" :size="22" />Çıkış Yap</button>
    </nav>
    <ModalShell :open="open && !verifying" title="Üyelik durumu" width="440px" @close="open = false">
      <p class="asm__note">{{ store.fullyVerified ? 'E-posta ve telefonunuz doğrulandı, hesabınız onaylı.' : 'E-posta ve telefonunuzu doğruladığınızda hesabınız "Onaylı" olur.' }}</p>
      <ul class="asm__checks">
        <li v-for="c in checks" :key="c.id">
          <div><strong>{{ c.label }}</strong><span>{{ c.value || 'Kayıtlı değil' }}</span></div>
          <span v-if="c.ok" class="asm__ok"><BaseIcon name="checkCircle" :size="18" />Doğrulandı</span>
          <BaseButton v-else-if="c.value" size="sm" @click="verifying = c.id">Doğrula</BaseButton>
          <BaseButton v-else size="sm" variant="secondary" to="/hesabim" @click="open = false">Numara ekle</BaseButton>
        </li>
      </ul>
    </ModalShell>
    <CodeVerifyModal
      :open="!!verifying" :title="verifying === 'email' ? 'E-posta doğrulama' : 'Telefon doğrulama'"
      :target="checks.find((c) => c.id === verifying)?.value ?? ''" @close="verifying = ''" @verified="onVerified"
    />
  </aside>
</template>

<style scoped>
.asm { background: #fff; border: 1px solid var(--c-border); border-radius: var(--radius); padding: 16px; min-width: 0; }
.asm__user { display: flex; flex-direction: column; padding-bottom: 16px; border-bottom: 1px solid var(--c-border); margin-bottom: 12px; min-width: 0; }
.asm__top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px; }
.asm__top .asm__av { background: var(--c-primary); font-size: 16px !important; font-weight: 600; }
.asm__badge { border: 0; display: inline-flex; align-items: center; gap: 4px; height: 28px; padding: 0 10px; border-radius: 8px; background: #f2f2f9; color: var(--c-primary); font-size: 13px; font-weight: 500; }
.asm__badge:hover { background: #e4e4f3; }
.asm__badge--ok { color: var(--c-success); }
.asm__note { font-size: 14px; color: var(--c-text-soft); }
.asm__checks li { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 0; }
.asm__checks li + li { border-top: 1px solid var(--c-border); }
.asm__checks div { display: flex; flex-direction: column; min-width: 0; }
.asm__checks div span { font-size: 14px; color: var(--c-text-soft); overflow: hidden; text-overflow: ellipsis; }
.asm__ok { display: inline-flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 500; color: var(--c-success); white-space: nowrap; }
.asm__user strong { font-size: 16px; line-height: 24px; font-weight: 600; color: var(--c-primary); }
.asm__mail { font-size: 14px; line-height: 20px; color: var(--c-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.asm nav { display: flex; flex-direction: column; }
.asm nav a, .asm__out { display: flex; align-items: center; gap: 14px; min-height: 48px; padding: 0 12px; border-radius: 8px; font-weight: 500; font-size: 15px; color: var(--c-text); }
.asm nav a + a { margin-top: 2px; }
.asm__out { position: relative; width: 100%; margin-top: 17px; border: 0; background: none; text-align: left; }
.asm__out::before { content: ''; position: absolute; top: -9px; left: 0; right: 0; height: 1px; background: var(--c-border); }
.asm nav a:hover, .asm__out:hover { background: var(--c-bg-soft); }
.asm nav .asm--on { background: #ececf8; color: var(--c-primary); }
@media (max-width: 991px) {
  .asm { padding: 8px; }
  .asm__user { display: none; }
  .asm nav { flex-direction: row; overflow-x: auto; gap: 4px; scrollbar-width: none; }
  .asm__out { width: auto; margin-top: 0; }
  .asm__out::before { display: none; }
  .asm nav a, .asm__out { white-space: nowrap; flex-shrink: 0; min-height: 42px; gap: 8px; }
  .asm nav a + a { margin-top: 0; }
}
</style>
