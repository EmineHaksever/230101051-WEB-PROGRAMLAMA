<script setup lang="ts">
// MOLEKÜL: Otel özellikleri (gruplanmış), Otel Hakkında, Otel Koşulları ve Önemli Bilgiler bölümleri.
import type { Brand, Product } from '~/types'
import type { IconName } from '~/utils/icons'

interface FeatureGroup {
  title: string
  icon: IconName
  items: string[]
}

const props = defineProps<{ product: Product; brand?: Brand }>()

const featureGroups = computed<FeatureGroup[]>(() => {
  const general: string[] = []
  const dining: string[] = []
  const wellness: string[] = []

  for (const raw of props.product.features) {
    const s = raw.toLocaleLowerCase('tr-TR')
    if (s.includes('her şey dahil') || s.includes('kahvaltı') || s.includes('pansiyon') || s.includes('restoran') || s.includes('bar')) {
      dining.push(raw)
    } else if (s.includes('havuz') || s.includes('plaj') || s.includes('spa') || s.includes('fitness') || s.includes('termal')) {
      wellness.push(raw)
    } else {
      general.push(raw)
    }
  }

  const roomSet = new Set<string>()
  for (const variant of props.product.variants) {
    for (const feat of variant.features) {
      const s = feat.toLocaleLowerCase('tr-TR')
      if (s.includes('iptal') || s.includes('iade') || s.includes('geç çıkış')) continue
      roomSet.add(feat)
    }
  }

  const groups: FeatureGroup[] = [
    { title: 'Genel Özellikler', icon: 'building', items: general },
    { title: 'Yeme & İçme', icon: 'food', items: dining },
    { title: 'Havuz, Plaj & Sağlık', icon: 'pool', items: wellness },
    { title: 'Oda Özellikleri', icon: 'bed', items: [...roomSet] }
  ]
  return groups.filter((g) => g.items.length > 0)
})

const policies = [
  {
    icon: 'clock' as IconName,
    title: 'Giriş Saati',
    text: 'Otele girişler en erken 14:00 itibarıyla başlar. Erken giriş talepleri müsaitliğe göre değerlendirilir.'
  },
  {
    icon: 'clock' as IconName,
    title: 'Çıkış Saati',
    text: 'Odadan çıkış işlemi en geç 12:00 saatine kadar tamamlanmalıdır.'
  },
  {
    icon: 'shield' as IconName,
    title: 'İptal ve Değişiklik Koşulu',
    text: 'İptal hakkı seçtiğiniz oda tipine göre değişir. Ücretsiz iptal sunulan odalarda belirtilen süreye kadar kesintisiz iptal yapılabilir; iade edilemez odalarda değişiklik sağlanmaz.'
  },
  {
    icon: 'people' as IconName,
    title: 'Çocuk ve Ek Yatak',
    text: 'Her odanın yetişkin ve çocuk kapasitesi oda kartında belirtilmiştir. Aile odalarında ek yatak olanağı sunulur.'
  }
]

const notes = [
  'Otele giriş sırasında konaklayacak tüm misafirlerin geçerli kimlik belgesi veya pasaport göstermesi gerekir.',
  'Açık havuz, plaj, çocuk kulübü ve benzeri mevsimlik alanların kullanım saatleri hava durumuna ve döneme göre değişebilir.',
  'Oda manzarası, yatak düzeni veya özel istekler tesisin o günkü müsaitliğine bağlı olarak karşılanır.',
  'Bu sayfadaki fiyatlar, puanlar ve tesis koşulları ders projesi kapsamında örnek veri olarak sunulmaktadır; gerçek rezervasyon ve ödeme yapılmaz.'
]
</script>

<template>
  <div class="hp">
    <section id="otel-ozellikleri" class="hp__sec hd-sec">
      <h2 class="section-title">Otel Özellikleri</h2>
      <div class="hp__groups">
        <div v-for="group in featureGroups" :key="group.title" class="hp__group">
          <div class="hp__ghead">
            <span class="hp__gicon"><BaseIcon :name="group.icon" :size="20" /></span>
            <h3>{{ group.title }}</h3>
          </div>
          <ul class="hp__list">
            <li v-for="item in group.items" :key="item">
              <BaseIcon name="check" :size="16" />
              <span>{{ item }}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <section class="hp__sec">
      <h2 class="section-title">Otel Hakkında</h2>
      <div class="hp__about">
        <p>{{ product.description }}</p>
        <p v-if="brand" class="hp__brand-note">
          Bu tesis <NuxtLink :to="`/marka/${brand.slug}`">{{ brand.name }}</NuxtLink> seçkisi içinde yer almaktadır.
        </p>
      </div>
    </section>

    <section id="otel-kosullari" class="hp__sec hd-sec">
      <h2 class="section-title">Otel Koşulları</h2>
      <div class="hp__policies">
        <article v-for="p in policies" :key="p.title" class="hp__policy">
          <span class="hp__picon"><BaseIcon :name="p.icon" :size="20" /></span>
          <div>
            <h3>{{ p.title }}</h3>
            <p>{{ p.text }}</p>
          </div>
        </article>
      </div>
    </section>

    <section id="onemli-bilgiler" class="hp__sec hd-sec">
      <h2 class="section-title">Önemli Bilgiler</h2>
      <div class="hp__notes">
        <div class="hp__notes-head">
          <BaseIcon name="info" :size="20" />
          <strong>Konaklama öncesi bilmeniz gerekenler</strong>
        </div>
        <ul>
          <li v-for="note in notes" :key="note">{{ note }}</li>
        </ul>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hp__sec { padding: 32px 0; border-bottom: 1px solid var(--c-border); }
.hp__groups { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
.hp__group { padding: 20px; border-radius: var(--radius); border: 1px solid var(--c-border); background: #fff; }
.hp__ghead { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; }
.hp__ghead h3 { font-size: 16.5px; color: var(--c-text); }
.hp__gicon { width: 34px; height: 34px; border-radius: 8px; background: var(--c-purple-light); color: var(--c-purple); display: grid; place-items: center; flex-shrink: 0; }
.hp__list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 14px; }
.hp__list li { display: flex; align-items: center; gap: 6px; font-size: 14px; color: var(--c-text-soft); }
.hp__list .icon { color: var(--c-success); }

.hp__about { padding: 22px; border-radius: var(--radius); background: var(--c-bg-soft); color: var(--c-text-soft); line-height: 1.75; }
.hp__brand-note { margin-top: 12px; font-size: 14.5px; }
.hp__brand-note a { color: var(--c-purple); font-weight: 600; text-decoration: underline; }

.hp__policies { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.hp__policy { display: flex; align-items: flex-start; gap: 12px; padding: 18px; border-radius: var(--radius); border: 1px solid var(--c-border); background: #fff; }
.hp__picon { width: 38px; height: 38px; border-radius: 8px; background: var(--c-primary-light); color: var(--c-primary); display: grid; place-items: center; flex-shrink: 0; }
.hp__policy h3 { font-size: 15.5px; margin-bottom: 4px; color: var(--c-text); }
.hp__policy p { font-size: 14px; line-height: 1.6; color: var(--c-text-soft); }

.hp__notes { padding: 20px 22px; border-radius: var(--radius); background: var(--c-warning-light); border: 1px solid #f6dca3; }
.hp__notes-head { display: flex; align-items: center; gap: 8px; color: var(--c-text); margin-bottom: 10px; font-size: 15.5px; }
.hp__notes-head .icon { color: var(--c-warning); }
.hp__notes ul { display: flex; flex-direction: column; gap: 8px; padding-left: 18px; list-style: disc; color: var(--c-text-soft); font-size: 14px; line-height: 1.6; }

@media (max-width: 991px) {
  .hp__groups, .hp__policies { grid-template-columns: 1fr; }
}
@media (max-width: 575px) {
  .hp__list { grid-template-columns: 1fr; }
}
</style>
