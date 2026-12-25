<script setup lang="ts">
// ORGANİZMA: Sayfanın en üstündeki arama bölümü (turna.com düzeni). #f5f5f9 zemin, en az 510px yükseklik.
// Ana sayfada sağ üstte turna.com'un hero görseli (public/images/turna); ürün sayfalarında (/otel, /otobus-bileti ...) sağ yarıyı kaplayan,
// sola ve aşağı doğru zemine karışan tek bir fotoğraf. Altta yasal not.
import type { ProductType } from '~/types'

const props = withDefaults(defineProps<{ initialFrom?: string; initialTo?: string; type?: ProductType; title?: string; landing?: boolean; compact?: boolean }>(), { type: 'flight', title: undefined, landing: false, compact: false })
const photos: Record<ProductType, number> = { flight: 9129698, hotel: 16574324, bus: 40919466, car: 17612417, ferry: 18175885 }
const heroTitle = computed(() => props.title ?? 'Fırsatlara Seyahat\nDünyası')
const mobileItems: Array<{ label: string; to: string; icon: string }> = [
  { label: 'Uçak', to: '/ucak-bileti', icon: 'airplane' },
  { label: 'Otel', to: '/otel', icon: 'hotel' },
  { label: 'Otobüs', to: '/otobus-bileti', icon: 'bus' },
  { label: 'Araç', to: '/arac-kiralama', icon: 'car' },
  { label: 'Feribot', to: '/feribot-bileti', icon: 'ferry' },
  { label: 'Puan', to: '/kredi-karti-puanlari', icon: 'card' }
]
</script>

<template>
  <section class="sh" :class="[`sh--${type}`, { 'sh--landing': landing, 'sh--compact': compact }]">
    <div v-if="landing" class="sh__bg" aria-hidden="true">
      <BaseImage :photo="photos[type]" alt="" :width="1400" ratio="auto" eager />
    </div>
    <div class="container sh__in">
      <!-- turna.com ana sayfa görseli (güncel ödev belgesi hedef sitenin orijinal görsellerine izin veriyor) -->
      <img v-if="!landing" class="sh__collage" src="/images/turna/home-hero.png" width="650" height="520" alt="" aria-hidden="true" fetchpriority="high">
      <HeroSearch :initial-from="initialFrom" :initial-to="initialTo" :key="type" :initial-type="type" :title="heroTitle" />
      <nav v-if="!landing" class="sh__mgrid" aria-label="Ürün türleri">
        <NuxtLink v-for="item in mobileItems" :key="item.to" :to="item.to" class="sh__mtile">
          <span class="sh__mbox"><img :src="'/images/turna/icons/' + item.icon + '.svg'" alt="" width="26" height="26" /></span>
          <span>{{ item.label }}</span>
        </NuxtLink>
      </nav>
      <p class="sh__legal">Turna Klon · Eğitim amaçlı arayüz çalışmasıdır, resmi Turna sitesi değildir.</p>
    </div>
  </section>
</template>

<style scoped>
/* turna.com: arama bölümü 38px üst/alt boşluk, en az 510px; ürün sayfalarında fotoğraf 861px genişlikte sağa yaslı */
.sh { position: relative; background: var(--c-bg-soft); padding: 38px 0 9px; min-height: 512px; overflow-x: clip; }
.sh__in { position: relative; }
/* turna.com ölçüleri: 650x520, başlığın (h1) 88px üstünden başlar (üst kısmı boş, header altında kalır), sağda ~87px taşar */
.sh__collage { position: absolute; top: -77px; right: calc(var(--gutter) - 87px); width: 650px; height: 520px; z-index: 0; pointer-events: none; }
.sh__bg { position: absolute; top: 0; right: 0; bottom: 0; width: min(861px, 62%); }
.sh__bg :deep(.img) { width: 100%; height: 100%; aspect-ratio: auto !important; }
.sh--ferry .sh__bg :deep(img) { object-position: center 88%; }
.sh__bg::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, #f5f5f9 0%, rgba(245, 245, 249, 0.6) 22%, rgba(245, 245, 249, 0) 50%), linear-gradient(0deg, #f5f5f9 0%, rgba(245, 245, 249, 0) 32%); }
.sh__mgrid { display: none; }
/* turna.com şehir otel sayfası: ürün sekmesi yok, 380px yüksek kısa hero */
@media (min-width: 1024px) {
  .sh--compact { min-height: 380px; padding-top: 74px; }
  .sh--compact :deep(.tabs) { display: none; }
}
.sh__legal { position: relative; margin-top: 18px; font-size: 11px; line-height: 17px; color: #8a8d93; }
@media (max-width: 1023px) { .sh__collage, .sh__bg { display: none; } }
@media (max-width: 767px) {
  .sh { padding: 24px 0; min-height: 0; }
  .sh:not(.sh--landing) :deep(.hs__head) { gap: 0; margin-bottom: 16px; }
  .sh:not(.sh--landing) :deep(.tabs),
  .sh:not(.sh--landing) :deep(.hs__trip),
  .sh:not(.sh--landing) :deep(.hs__form),
  .sh:not(.sh--landing) :deep(.hs__extra),
  .sh:not(.sh--landing) :deep(.hs__err),
  .sh:not(.sh--landing) :deep(.hs__note) { display: none; }
  .sh:not(.sh--landing) .sh__mgrid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px 8px;
    padding: 20px 12px;
    background: var(--c-bg);
    border-radius: 16px;
    box-shadow: var(--shadow);
  }
  .sh__mtile {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    text-align: center;
    color: var(--c-text);
    font-size: 14px;
    line-height: 20px;
    font-weight: 500;
  }
  .sh__mbox {
    width: 48px;
    height: 48px;
    border-radius: 12px;
    background: var(--c-primary);
    color: #fff;
    display: grid;
    place-items: center;
    transition: background 0.15s;
  }
  .sh__mtile:active .sh__mbox { background: var(--c-primary-dark); }
}
</style>
