<script setup lang="ts">
// MOLEKÜL: "Sana özel fırsatlar" kuponu. turna.com'daki katmanlarla aynı:
// solda ikonlu koçan, koçan ile gövde arasında kesikli çizgi ve üst/alt çentik halkası,
// sağda ürün adı ve indirim tutarı (mor, 125px'te kesilir), gövdenin arkasında sağa taşan ikinci bilet katmanı.
import type { IconName } from '~/utils/icons'

defineProps<{ icon: IconName; label: string; amount: string; to: string }>()
</script>

<template>
  <NuxtLink :to="to" class="ct">
    <span class="ct__stub"><BaseIcon :name="icon" :size="24" /></span>
    <span class="ct__notch ct__notch--t" aria-hidden="true" />
    <span class="ct__notch ct__notch--b" aria-hidden="true" />
    <span class="ct__dash" aria-hidden="true" />
    <span class="ct__body"><span class="ct__lbl">{{ label }}</span><strong class="ct__amt">{{ amount }}</strong></span>
    <span class="ct__back" aria-hidden="true" />
  </NuxtLink>
</template>

<style scoped>
.ct { position: relative; flex: 0 0 208px; display: flex; height: 100px; color: var(--c-purple); }
.ct__stub { flex: 0 0 44px; display: grid; place-items: center; background: #fff; border: 1px solid #dedbf9; border-right: 0; border-radius: 8px 0 0 8px; }
.ct__notch { position: absolute; left: 43px; z-index: 10; width: 14px; height: 14px; transform: translateX(-50%); border: 1px solid #dedbf9; border-radius: 50%; }
.ct__notch--t { top: -7px; }
.ct__notch--b { bottom: -7px; }
.ct__dash { position: absolute; top: 7px; left: 43px; width: 1px; height: 88%; background: repeating-linear-gradient(#dedbf9 0 4px, transparent 4px 8px) 0 0 / 1px 9px repeat-y; }
.ct__body { position: absolute; top: 0; left: 44px; right: 0; z-index: 2; height: 100%; display: flex; flex-direction: column; justify-content: center; padding: 0 16px; background: #fff; border: 1px solid #dedbf9; border-left: 0; border-radius: 0 8px 8px 0; }
.ct__back { position: absolute; top: 6px; right: -7px; z-index: 1; width: 50px; height: calc(100% - 12px); background: #fff; border-radius: 0 8px 8px 0; box-shadow: inset -1px 0 0 0 #dedbf9; }
.ct__lbl { font-size: 18px; line-height: 28px; font-weight: 500; }
.ct__amt { width: 125px; font-size: 18px; line-height: 28px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
</style>
