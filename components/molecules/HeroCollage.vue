<script setup lang="ts">
// MOLEKÜL: Ana sayfa arama alanının sağındaki ve /iletisim sayfasındaki SVG kolaj.
// Sağ yarıda kanatlarını açmış kuş / X düzeninde 4 asimetrik kanat yaprağı (uçak, otobüs, aile, feribot)
// ve arkadan sola doğru yoğunlaşıp radyal maskeyle soluklaşan 45° kırılmalı devre çizgisi deseni.
// Turna'nın görselleri kullanılmaz; fotoğraflar projedeki yerel Pexels kopyalarıdır.
type WingShape = 'tl' | 'tr' | 'bl' | 'br'

interface Leaf {
  photo: number
  x: number
  y: number
  w: number
  h: number
  shape: WingShape
  align: string
  alt: string
}

interface Trace {
  points: string
  start: [number, number]
  end?: [number, number]
  solid?: boolean
}

const leaves: Leaf[] = [
  { photo: 38150772, x: 234, y: 26, w: 196, h: 190, shape: 'tl', align: 'xMidYMid slice', alt: 'Gökyüzünde yükselen yolcu uçağı' },
  { photo: 40919466, x: 382, y: 18, w: 256, h: 224, shape: 'tr', align: 'xMidYMid slice', alt: 'Yolcularını alan şehirler arası otobüs' },
  { photo: 27176986, x: 212, y: 234, w: 292, h: 236, shape: 'bl', align: 'xMidYMid slice', alt: 'Tatilde gülümseyen mutlu aile' },
  { photo: 18175885, x: 356, y: 254, w: 278, h: 236, shape: 'br', align: 'xMidYMax slice', alt: 'Mavi sularda ilerleyen feribot' }
]

// Deterministik devre izi üreticisi (Math.random yok; SSR ve istemci birebir aynı SVG üretir).
// Her kayıt: [xStart, yStart, bendX, dy, xEnd, secondBendX?, dy2?, solidEnd?] — tüm kırılmalar tam 45°'dir.
type TraceSpec = [number, number, number, number, number, number?, number?, boolean?]

const traceSpecs: TraceSpec[] = [
  // Üst kanat arkası ve sol üst demet
  [118, 28, 206, 20, 310],
  [86, 44, 174, 16, 296, 242, 14],
  [144, 62, 224, -18, 354],
  [64, 78, 152, 22, 298],
  [104, 94, 198, 18, 344, 272, -16],
  [48, 112, 134, 16, 286],
  [136, 128, 214, -14, 336, undefined, undefined, true],
  [36, 144, 120, 20, 304],
  [88, 158, 176, 18, 348],
  // Orta ana veri yolu (yaprakların hemen solunda en yoğun bölge)
  [22, 174, 118, 22, 326, 232, -18],
  [54, 188, 148, 16, 362],
  [16, 204, 102, -18, 284, 202, 20],
  [76, 218, 166, 20, 378, undefined, undefined, true],
  [28, 232, 116, 14, 310],
  [92, 246, 184, -16, 396],
  [14, 260, 108, 18, 302, 218, -14],
  [58, 274, 154, 22, 368],
  [24, 288, 126, -16, 316, undefined, undefined, true],
  [82, 302, 174, 18, 358, 266, 16],
  [34, 316, 132, 16, 320],
  [102, 330, 192, -18, 366],
  [44, 344, 140, 20, 308, 224, -16],
  // Alt kanat arkası ve sol alt demet
  [72, 360, 162, 18, 334],
  [38, 376, 124, -16, 292, undefined, undefined, true],
  [96, 392, 188, 20, 352],
  [56, 408, 146, 16, 318, 244, -18],
  [114, 424, 204, -20, 364],
  [78, 442, 168, 18, 338],
  [132, 458, 222, 16, 386, undefined, undefined, true],
  [104, 476, 194, -18, 358],
  [158, 492, 248, -14, 408],
  // Sol kenarda kısa dallanma izleri (devre derinliği)
  [148, 86, 186, 18, 240],
  [124, 208, 158, -14, 222],
  [138, 294, 174, 16, 236],
  [152, 384, 188, -16, 250],
  // Sağ ve alt-üst boşluklardan sızan ince uzantılar
  [322, 22, 352, 22, 412],
  [478, 242, 526, 0, 590],
  [308, 488, 344, 16, 448],
  [520, 482, 556, -18, 624]
]

const traces: Trace[] = traceSpecs.map(([x0, y0, bx1, dy1, xEnd, bx2, dy2, solid]) => {
  const pts: Array<[number, number]> = [[x0, y0]]
  let y = y0
  if (dy1 !== 0) {
    const dx1 = Math.abs(dy1)
    pts.push([bx1, y], [bx1 + dx1, y + dy1])
    y += dy1
  }
  if (bx2 !== undefined && dy2 !== undefined && dy2 !== 0) {
    const dx2 = Math.abs(dy2)
    pts.push([bx2, y], [bx2 + dx2, y + dy2])
    y += dy2
  }
  pts.push([xEnd, y])
  return {
    points: pts.map(([px, py]) => `${px},${py}`).join(' '),
    start: [x0, y0],
    end: [xEnd, y],
    solid
  }
})
</script>

<template>
  <svg class="hc" viewBox="0 0 650 520" role="img" aria-label="Uçak, otobüs, aile ve feribot fotoğraflarından oluşan kanat biçimli seyahat kolajı">
    <defs>
      <clipPath id="hc-tl" clipPathUnits="objectBoundingBox"><path d="M0,0 C0.48,0.06 0.88,0.44 1,1 C0.44,0.92 0.10,0.58 0,0 Z" /></clipPath>
      <clipPath id="hc-tr" clipPathUnits="objectBoundingBox"><path d="M0,0 C0.50,0.04 0.88,0.42 1,1 C0.32,0.96 0.06,0.68 0,0 Z" /></clipPath>
      <clipPath id="hc-bl" clipPathUnits="objectBoundingBox"><path d="M0,1 C0.06,0.34 0.42,0.04 1,0 C0.72,0.38 0.40,0.82 0,1 Z" /></clipPath>
      <clipPath id="hc-br" clipPathUnits="objectBoundingBox"><path d="M0,1 C0.12,0.42 0.44,0.08 1,0 C0.90,0.62 0.56,0.96 0,1 Z" /></clipPath>
      <radialGradient id="hc-fade" cx="0.50" cy="0.50" r="0.54">
        <stop offset="0.28" stop-color="#fff" stop-opacity="1" />
        <stop offset="0.68" stop-color="#fff" stop-opacity="0.65" />
        <stop offset="1" stop-color="#fff" stop-opacity="0" />
      </radialGradient>
      <mask id="hc-mask"><rect width="650" height="520" fill="url(#hc-fade)" /></mask>
      <filter id="hc-shadow" x="-10%" y="-10%" width="124%" height="128%">
        <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#01007f" flood-opacity="0.13" />
      </filter>
    </defs>

    <g mask="url(#hc-mask)" fill="none" stroke="#cfd6ea" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <template v-for="(t, i) in traces" :key="i">
        <polyline :points="t.points" />
        <circle :cx="t.start[0]" :cy="t.start[1]" :r="t.solid ? 2 : 2.8" :fill="t.solid ? '#cfd6ea' : '#f5f5f9'" />
        <circle v-if="t.end && i % 3 === 0" :cx="t.end[0]" :cy="t.end[1]" r="2.2" fill="#f5f5f9" />
      </template>
    </g>

    <g filter="url(#hc-shadow)">
      <image
        v-for="l in leaves"
        :key="l.photo"
        :href="localPhotoUrl(l.photo)"
        :x="l.x"
        :y="l.y"
        :width="l.w"
        :height="l.h"
        :preserveAspectRatio="l.align"
        :clip-path="`url(#hc-${l.shape})`"
      >
        <title>{{ l.alt }}</title>
      </image>
    </g>

    <g filter="url(#hc-shadow)" aria-hidden="true">
      <path d="M524,334 C524,328 529,324 535,324 C537,317 544,313 552,315 C557,310 566,311 570,317 C576,318 580,323 580,329 C580,335 575,339 569,339 L531,339 C527,339 524,337 524,334 Z" fill="#fff" opacity="0.92" />
      <path d="M214,270 C214,266 218,263 222,263 C224,258 229,255 235,257 C239,254 245,255 248,259 C252,260 255,263 255,267 C255,271 251,274 247,274 L219,274 C216,274 214,272 214,270 Z" fill="#fff" opacity="0.88" />
      <path d="M358,214 L344,218 L334,209 L330,210 L335,221 L324,225 L319,221 L316,222 L320,228 L319,234 L322,233 L325,229 L337,226 L337,238 L341,237 L345,223 L359,218 C362,217 362,213 358,214 Z" fill="#01007f" opacity="0.86" />
    </g>
  </svg>
</template>

<style scoped>
.hc { display: block; width: 100%; height: 100%; }
</style>
