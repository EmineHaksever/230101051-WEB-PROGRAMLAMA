// Fotoğrafları internetsiz sunum için indirir: public/images/px-<id>.jpg
// Kullanım:  npm run images            (eksik olanları indirir)
//            npm run images -- --dry   (yalnızca listeler)
// BaseImage atomu önce bu yerel kopyayı, yoksa Pexels'i, o da açılmazsa renkli yedek zemini gösterir.
// İnternetsiz sunumdan önce bir kez internete bağlıyken çalıştırın; sonra internet gerekmez.
// Fotoğraflar Pexels lisansıyla ücretsiz kullanılabilir: https://www.pexels.com/license/
import { access, mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const outDir = join('public', 'images')
const dryRun = process.argv.includes('--dry')
const exists = (p) => access(p).then(() => true, () => false)
const pexels = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1200`

/** Veri dosyalarındaki ve kaynak koddaki tüm fotoğraf kimlikleri */
async function collectIds() {
  const ids = new Set()
  for (const file of await readdir('server-api/data')) {
    const src = await readFile(join('server-api/data', file), 'utf8')
    for (const m of src.matchAll(/"photos?"\s*:\s*(\[[^\]]*\]|\d+)/g)) for (const n of m[1].match(/\d{4,}/g) ?? []) ids.add(Number(n))
  }
  for (const dir of ['pages', 'components', 'layouts', 'services']) {
    const walk = async (d) => {
      for (const e of await readdir(d, { withFileTypes: true })) {
        const p = join(d, e.name)
        if (e.isDirectory()) await walk(p)
        else {
          // "photo" / "Photos" geçen satırlardaki 6-9 haneli sayılar Pexels kimlikleridir (ör. :photo="27176986", heroPhotos)
          for (const line of (await readFile(p, 'utf8')).split('\n')) {
            if (/photo/i.test(line)) for (const m of line.matchAll(/\b(\d{6,9})\b/g)) ids.add(Number(m[1]))
          }
        }
      }
    }
    await walk(dir)
  }
  return [...ids].sort((a, b) => a - b)
}

const ids = await collectIds()
await mkdir(outDir, { recursive: true })
let ok = 0
let skipped = 0
let failed = 0
let streak = 0
console.log(`${ids.length} fotoğraf ${dryRun ? 'listeleniyor' : 'indiriliyor'} → public/images`)
for (const id of ids) {
  const file = join(outDir, `px-${id}.jpg`)
  if (await exists(file)) { skipped++; continue }
  if (dryRun) { console.log(`  px-${id}.jpg  ←  ${pexels(id)}`); continue }
  try {
    const res = await fetch(pexels(id), { signal: AbortSignal.timeout(20000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    await writeFile(file, Buffer.from(await res.arrayBuffer()))
    ok++
    streak = 0
    process.stdout.write(`\r  ${ok + skipped}/${ids.length}`)
  } catch (err) {
    failed++
    streak++
    console.log(`\n  px-${id}.jpg indirilemedi (${err instanceof Error ? err.message : err})`)
    if (streak >= 3 && ok === 0) {
      console.log('\nArka arkaya 3 fotoğraf indirilemedi; internet bağlantısı yok gibi görünüyor.')
      console.log('İnternete bağlıyken "npm run images" komutunu tekrar çalıştırın. Site bu arada renkli yedek zeminle çalışır.')
      break
    }
  }
}
console.log(`\nBitti: ${ok} yeni, ${skipped} zaten vardı, ${failed} hata.`)
