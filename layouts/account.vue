<script setup lang="ts">
// ŞABLON (account): Hesabım sayfaları. Üst menü + sol ikon şeridi + hesap menüsü + sağda içerik kartları + alt bilgi.
</script>

<template>
  <div class="lac">
    <AppHeader />
    <SideRail />
    <main class="lac__main">
      <div class="container lac__grid">
        <AccountSideMenu />
        <section class="lac__content"><slot /></section>
      </div>
    </main>
    <AppFooter />
  </div>
</template>

<style scoped>
.lac { min-height: 100vh; display: flex; flex-direction: column; background: var(--c-bg-soft); }
.lac__main { flex: 1; padding: 24px 0 48px; }
.lac__grid { display: grid; grid-template-columns: 280px minmax(0, 1fr); gap: 24px; align-items: start; }
.lac__content { min-width: 0; }
@media (min-width: 768px) { .lac__main, .lac :deep(.ft) { margin-left: 72px; } }
@media (max-width: 991px) { .lac__main { padding-top: 14px; } .lac__grid { grid-template-columns: minmax(0, 1fr); gap: 14px; } }
</style>
