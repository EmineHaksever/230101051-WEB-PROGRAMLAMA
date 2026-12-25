<script setup lang="ts">
// MOLEKÜL: Kullanıcı menüsünün içeriği: ad ve e-posta kartı, hesap bağlantıları, "Çıkış Yap".
// Header, ödeme header'ı ve mobil menü bunu kullanır; bağlantılar utils/accountMenu.ts'den gelir.
defineProps<{ initials: string; name: string; email?: string }>()
defineEmits<{ navigate: []; logout: [] }>()
</script>

<template>
  <div class="ump">
    <div class="ump__card">
      <BaseAvatar :initials="initials" :size="44" class="ump__av" />
      <div><strong>{{ name }}</strong><span :title="email">{{ email }}</span></div>
    </div>
    <NuxtLink v-for="l in accountDropdownLinks" :key="l.to" :to="l.to" @click="$emit('navigate')"><BaseIcon :name="l.icon" :size="22" />{{ l.label }}</NuxtLink>
    <button type="button" @click="$emit('logout')"><BaseIcon name="logout" :size="22" />Çıkış Yap</button>
  </div>
</template>

<style scoped>
/* Üstte kullanıcı kartı, altında ince çizgilerle ayrılan satırlar */
.ump__card { display: flex; align-items: center; gap: 12px; padding: 16px 0; }
.ump__av { background: var(--c-primary); font-size: 16px !important; font-weight: 600; }
.ump__card > div { min-width: 0; display: flex; flex-direction: column; }
.ump__card strong { font-size: 16px; line-height: 24px; font-weight: 500; color: var(--c-primary); }
.ump__card div > span { font-size: 14px; line-height: 20px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ump > a, .ump > button { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 52px; padding: 0; border: 0; border-top: 1px solid #ececf1; background: none; font-size: 16px; font-weight: 500; text-align: left; color: var(--c-text); }
.ump .icon { color: var(--c-primary); }
.ump > a:hover, .ump > button:hover { color: var(--c-primary); }
</style>
