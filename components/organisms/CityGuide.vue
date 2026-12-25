<script setup lang="ts">
// ORGANİZMA: "Şehir Rehberi". turna.com'daki gibi tek sıra yatay karusel: 261x240 kartlar, 24px ara,
// 10px köşe, alta doğru koyulaşan degrade, sol altta 20px şehir adı. Şehirler ve sırası Turna'daki gibi.
// Tıklanınca o şehirdeki seçenekler aranır.
const cities: Array<[string, string, string]> = [
  ['ankara', 'Ankara', 'cities/ankara.png'],
  ['istanbul', 'İstanbul', 'cities/istanbul.png'],
  ['izmir', 'İzmir', 'cities/izmir.png'],
  ['eskisehir', 'Eskişehir', 'cities/eskisehir.png'],
  ['antalya', 'Antalya', 'popular/antalya.png'],
  ['adana', 'Adana', 'cities/adana.png'],
  ['mardin', 'Mardin', 'cities/mardin.png']
]
</script>

<template>
  <section>
    <SectionHeader title="Şehir Rehberi" />
    <div class="cg">
      <NuxtLink v-for="[slug, name, img] in cities" :key="slug" :to="{ path: '/arama', query: { q: name } }" class="cg__item">
        <img :src="'/images/turna/' + img" :alt="name" loading="lazy" />
        <strong>{{ name }}</strong>
      </NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.cg { display: flex; gap: 24px; padding-bottom: 40px; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
.cg::-webkit-scrollbar { display: none; }
.cg__item { position: relative; flex: 0 0 261px; display: block; height: 240px; border-radius: 10px; overflow: hidden; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05); scroll-snap-align: start; }
.cg__item > img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s; }
.cg__item::after { content: ''; position: absolute; inset: 0; background: linear-gradient(rgba(0, 0, 55, 0), rgba(0, 0, 55, 0.5) 75%, rgb(0, 0, 55)); }
.cg__item strong { position: absolute; left: 24px; bottom: 24px; z-index: 1; color: #fff; font-size: 20px; line-height: 28px; font-weight: 400; }
.cg__item:hover > img { transform: scale(1.05); }
/* turna.com: 1024px üstünde 3.25 kart, 1280px üstünde 6 kart görünür; alt boşluk yalnızca dar ekranda */
@media (min-width: 1024px) { .cg { padding-bottom: 0; } .cg__item { flex-basis: calc((100% - 72px) / 3.25); } }
@media (min-width: 1280px) { .cg__item { flex-basis: calc((100% - 120px) / 6); } }
@media (max-width: 767px) {
  .cg { gap: 12px; padding-bottom: 0; scroll-padding-inline: 16px; margin-inline: -16px; padding-inline: 16px; }
  .cg__item { flex-basis: 72%; height: 220px; }
}
</style>
