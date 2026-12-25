<script setup lang="ts">
// MOLEKÜL: Kampanya kartı. Turna'daki gibi: üstte görsel (indirim etiketiyle), başlık,
// altta "kaç gün kaldı" bilgisi ve "Keşfet" bağlantısı.
import type { Campaign } from '~/types'

const props = defineProps<{ campaign: Campaign }>()
// Kalan gün yalnızca tarayıcıda hesaplanır (sunucu ve istemci aynı HTML'i üretsin diye).
// Molekül kuralı gereği composable kullanılmaz; yerel durum + onMounted yeterli.
const hydrated = ref(false)
onMounted(() => { hydrated.value = true })
const daysLeft = computed(() => {
  if (!hydrated.value) return null
  const end = new Date(`${props.campaign.validUntil}T23:59:59+03:00`).getTime()
  return Math.max(0, Math.ceil((end - Date.now()) / 86400000))
})
</script>

<template>
  <NuxtLink :to="`/kampanyalar/${campaign.slug}`" class="cc">
    <div class="cc__img">
      <img v-if="campaign.image" class="campaign-image" :src="campaign.image" :alt="campaign.title" width="598" height="516" />
      <BaseImage v-else :photo="campaign.photo" :alt="campaign.title" :width="600" ratio="292 / 251" fallback-icon="ticket" />
      <span v-if="!campaign.image" class="cc__tag" :style="{ background: campaign.color }">{{ campaign.discountText }}</span>
    </div>
    <div class="cc__body">
      <h3>{{ campaign.title }}</h3>
      <div class="cc__foot">
        <span class="cc__days">{{ daysLeft === null ? formatDate(campaign.validUntil) : `${daysLeft} gün kaldı` }}</span>
        <span class="cc__more">Keşfet <BaseIcon name="arrowRight" :size="18" /></span>
      </div>
    </div>
  </NuxtLink>
</template>

<style scoped>
.campaign-image { display: block; width: 100%; height: auto; }
/* turna.com: 1px çerçeveli 10px köşeli kart, 292x251 görsel, 18px kalın başlık (en çok 3 satır),
   altta gri "… gün kaldı" etiketi ve lacivert "Keşfet →" */
.cc { display: flex; flex-direction: column; border-radius: 10px; overflow: hidden; border: 1px solid var(--c-border); background: #fff; transition: box-shadow 0.2s; height: 100%; }
.cc:hover { box-shadow: var(--shadow); }
.cc__img { position: relative; }
.cc__tag { position: absolute; left: 12px; bottom: 12px; color: #fff; font-weight: 600; font-size: 20px; line-height: 28px; padding: 2px 10px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2); }
.cc__body { padding: 16px; display: flex; flex-direction: column; gap: 21px; flex: 1; }
.cc h3 { font-size: 18px; line-height: 26px; height: 78px; font-weight: 600; color: var(--c-text); display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.cc__foot { margin-top: auto; display: flex; justify-content: space-between; align-items: center; min-height: 28px; }
.cc__days { font-size: 12px; line-height: 16px; font-weight: 500; color: var(--c-text); background: var(--c-chip); border-radius: 6px; padding: 4px 8px; }
.cc__more { display: inline-flex; align-items: center; gap: 4px; font-size: 14px; line-height: 20px; font-weight: 500; color: var(--c-primary); }
</style>
