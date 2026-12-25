<script setup lang="ts">
// ORGANİZMA: Çerez bildirimi. Seçim bu tarayıcıda saklanır, bir kez gösterilir.
const ui = useUiStore()
onMounted(() => ui.loadCookieChoice())
const visible = ref(false)
onMounted(() => { visible.value = ui.cookieChoice === '' })
function choose(choice: 'all' | 'necessary'): void {
  ui.setCookieChoice(choice)
  visible.value = false
}
</script>

<template>
  <Transition name="fade">
    <div v-if="visible" class="ck" role="region" aria-label="Çerez bildirimi">
      <p>Bu demo site, sepetinizi ve tercihlerinizi hatırlamak için tarayıcınızın deposunu kullanır. Ayrıntılar <NuxtLink to="/gizlilik-politikasi">gizlilik politikasında</NuxtLink>.</p>
      <div class="ck__btns">
        <BaseButton size="sm" variant="outline" @click="choose('necessary')">Yalnızca gerekli</BaseButton>
        <BaseButton size="sm" @click="choose('all')">Tümünü kabul et</BaseButton>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.ck { position: fixed; left: 20px; bottom: 20px; z-index: 150; max-width: 460px; background: #fff; border-radius: var(--radius); box-shadow: var(--shadow-lg); padding: 16px; font-size: 13.5px; display: flex; flex-direction: column; gap: 12px; }
.ck a { color: var(--c-purple); text-decoration: underline; }
.ck__btns { display: flex; gap: 8px; justify-content: flex-end; }
@media (max-width: 767px) { .ck { left: 10px; right: 10px; bottom: 10px; } }
</style>
