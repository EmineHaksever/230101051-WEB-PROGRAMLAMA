// Atomic Design katman denetimi: npm run check:layers
// Kurallar (AGENTS.md):
//  - atom      → başka proje bileşeni kullanmaz (yalnızca Nuxt yerleşikleri); store, composable, API yok
//  - molekül   → atom + molekül; store ve API yok (yalnızca prop/emit)
//  - organizma → atom + molekül + organizma; store/composable serbest
//  - layout    → bileşen yerleştirir, store ve API kullanmaz
// Bağımlılık yönü yalnızca yukarıdır; ters yöndeki her kullanım hata sayılır.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const LAYERS = ['atoms', 'molecules', 'organisms']
const rank = { atoms: 0, molecules: 1, organisms: 2 }

/** Bileşen adı → katman */
const layerOf = new Map()
for (const layer of LAYERS) {
  for (const file of readdirSync(join('components', layer))) {
    if (file.endsWith('.vue')) layerOf.set(file.replace('.vue', ''), layer)
  }
}

/** composables/ klasöründeki dışa aktarılan fonksiyonlar */
const composables = new Set()
for (const file of readdirSync('composables')) {
  const src = readFileSync(join('composables', file), 'utf8')
  for (const m of src.matchAll(/export (?:async )?function (\w+)/g)) composables.add(m[1])
}

const kebabToPascal = (s) => s.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase())

/** Şablonda kullanılan proje bileşenleri */
function usedComponents(src) {
  const template = src.slice(src.indexOf('<template>'))
  const found = new Set()
  for (const m of template.matchAll(/<([A-Za-z][\w-]*)/g)) {
    const name = m[1].includes('-') ? kebabToPascal(m[1]) : m[1]
    if (layerOf.has(name)) found.add(name)
  }
  return found
}

function scriptOf(src) {
  const m = src.match(/<script[^>]*>([\s\S]*?)<\/script>/)
  return m ? m[1] : ''
}

const problems = []
function check(file, layer, src) {
  const script = scriptOf(src)
  const uses = (re) => re.test(script) || re.test(src.slice(src.indexOf('<template>')))
  // 1) Bileşen bağımlılık yönü
  for (const name of usedComponents(src)) {
    const target = layerOf.get(name)
    if (layer === 'layouts') continue
    if (layer === 'atoms') problems.push(`${file}: atom başka bileşene bağımlı olamaz (${name})`)
    else if (rank[target] > rank[layer]) problems.push(`${file}: ${layer} katmanı daha üst katmandaki ${name} (${target}) bileşenini kullanıyor`)
  }
  // 2) Store / API erişimi
  if (layer === 'atoms' || layer === 'molecules' || layer === 'layouts') {
    if (uses(/\buse\w+Store\s*\(/)) problems.push(`${file}: ${layer} katmanı store kullanamaz`)
    if (uses(/\b(apiFetch|useApiData|useFetch|useAsyncData|\$fetch)\b/)) problems.push(`${file}: ${layer} katmanı API'ye erişemez`)
  }
  // 3) Atomlar proje composable'ı kullanamaz
  if (layer === 'atoms') {
    for (const c of composables) if (new RegExp(`\\b${c}\\s*\\(`).test(script)) problems.push(`${file}: atom, ${c} composable'ını kullanamaz`)
  }
}

let count = 0
for (const layer of LAYERS) {
  for (const file of readdirSync(join('components', layer)).filter((f) => f.endsWith('.vue'))) {
    check(`components/${layer}/${file}`, layer, readFileSync(join('components', layer, file), 'utf8'))
    count++
  }
}
for (const file of readdirSync('layouts').filter((f) => f.endsWith('.vue'))) {
  check(`layouts/${file}`, 'layouts', readFileSync(join('layouts', file), 'utf8'))
  count++
}

const summary = LAYERS.map((l) => `${[...layerOf.values()].filter((v) => v === l).length} ${l}`).join(', ')
if (problems.length) {
  console.error(`✗ ${problems.length} katman ihlali bulundu:\n  - ${problems.join('\n  - ')}`)
  process.exit(1)
}
console.log(`✓ Katman kuralları sağlanıyor (${count} dosya denetlendi: ${summary}, ${readdirSync('layouts').length} layout).`)
