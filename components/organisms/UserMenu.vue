<script setup lang="ts">
// ORGANİZMA: Sağ üstteki avatar düğmesi ve açılır kullanıcı menüsü (AppHeader ve CheckoutHeader ortak kullanır).
// Dışarı tıklayınca, Escape ile ve sayfa değişince kapanır.
const auth = useAuthStore()
const route = useRoute()
const logout = useLogout()
const open = ref(false)
const box = ref<HTMLElement | null>(null)
watch(() => route.fullPath, () => { open.value = false })
function onOutside(e: MouseEvent): void {
  if (open.value && box.value && !box.value.contains(e.target as Node)) open.value = false
}
function onKey(e: KeyboardEvent): void { if (e.key === 'Escape') open.value = false }
onMounted(() => { document.addEventListener('mousedown', onOutside); document.addEventListener('keydown', onKey) })
onBeforeUnmount(() => { document.removeEventListener('mousedown', onOutside); document.removeEventListener('keydown', onKey) })
function onLogout(): Promise<void> {
  open.value = false
  return logout()
}
</script>

<template>
  <div ref="box" class="um">
    <button type="button" class="um__btn" :aria-expanded="open" :aria-label="`Hesap menüsü, ${auth.displayName}`" :title="auth.displayName" @click="open = !open">
      <BaseAvatar :initials="auth.initials" :size="44" class="um__av" />
    </button>
    <div v-if="open" class="um__menu">
      <UserMenuPanel :initials="auth.initials" :name="auth.displayName" :email="auth.user?.email" @navigate="open = false" @logout="onLogout" />
    </div>
  </div>
</template>

<style scoped>
.um { position: relative; flex: 0 0 auto; }
.um__btn { display: block; border: 0; background: none; border-radius: 50%; padding: 0; }
.um__av { display: grid; background: var(--c-primary); font-size: 16px !important; font-weight: 600; }
.um__menu { position: absolute; right: 0; top: calc(100% + 8px); width: 272px; max-height: calc(100vh - var(--header-h) - 8px); overflow-y: auto; background: #fff; border-radius: 10px; box-shadow: 0 16px 50px 2px rgba(20, 20, 20, 0.2); padding: 0 16px; }
@media (max-width: 767px) { .um__av { width: 36px !important; height: 36px !important; font-size: 14px !important; } }
</style>
