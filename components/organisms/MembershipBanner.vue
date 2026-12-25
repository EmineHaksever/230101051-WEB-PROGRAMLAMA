<script setup lang="ts">
// ORGANİZMA: "Fırsatlara Seyahat Dünyasına Katılın" üyelik bandı. Turna'daki gibi 400px yüksek, fotoğraf bütün
// bandı kaplar ve soldan sağa açılan açık gri degradeyle metnin altı okunur kalır. Giriş yapmış kullanıcıya gösterilmez.
const auth = useAuthStore()
const hydrated = useHydrated()
const perks = ['Kişiselleştirilmiş seyahat önerileri', 'Üyeliğinize özel ayrıcalıklar', 'Seyahat kampanya ve fırsatları']
</script>

<template>
  <section v-if="!(hydrated && auth.isLoggedIn)" class="mb">
    <img class="mb__img" src="/images/turna/banners/register.png" alt="" loading="lazy" />
    <div class="mb__text">
      <h2>Fırsatlara Seyahat Dünyasına Katılın</h2>
      <ul><li v-for="p in perks" :key="p"><BaseIcon name="checkCircle" :size="20" />{{ p }}</li></ul>
      <NuxtLink to="/uye-ol" class="mb__btn">Ücretsiz Üye Ol<BaseIcon name="arrowRight" :size="20" /></NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.mb { position: relative; height: 400px; border-radius: 10px; overflow: hidden; background: var(--c-bg-soft); }
.mb__img { position: absolute; inset: 0 0 0 auto; width: min(100%, 913px); object-fit: cover; height: 100%; }
.mb::after { content: ''; position: absolute; inset: 0; background: linear-gradient(87deg, #f5f5f9 41%, rgba(245, 245, 249, 0) 70%); }
.mb__text { position: relative; z-index: 1; height: 100%; padding: 60px 0 60px 60px; display: flex; flex-direction: column; justify-content: center; gap: 40px; align-items: flex-start; max-width: 660px; }
.mb h2 { font-size: 36px; line-height: 40px; font-weight: 600; color: var(--c-text); }
.mb ul { display: flex; flex-direction: column; gap: 16px; margin-top: -16px; }
.mb li { display: flex; gap: 4px; align-items: center; font-size: 18px; line-height: 28px; color: var(--c-text); }
.mb li :deep(svg) { color: var(--c-text); margin-right: 4px; }
.mb__btn { display: inline-flex; align-items: center; gap: 8px; height: 50px; padding: 0 24px; border-radius: 10px; background: var(--c-primary); color: #fff; font-size: 18px; font-weight: 500; }
.mb__btn:hover { background: var(--c-primary-dark); }
@media (max-width: 1023px) { .mb::after { background: linear-gradient(87deg, #f5f5f9 55%, rgba(245, 245, 249, 0.2) 90%); } }
@media (max-width: 767px) {
  .mb { height: auto; }
  .mb__img { display: none; }
  .mb::after { display: none; }
  .mb__text { padding: 28px 20px; gap: 24px; }
  .mb h2 { font-size: 24px; line-height: 30px; }
  .mb ul { margin-top: -8px; gap: 10px; }
  .mb li { font-size: 15px; }
}
</style>
