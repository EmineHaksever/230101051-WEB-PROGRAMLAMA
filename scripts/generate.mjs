// Statik çıktı: npm run generate
// SSR sayfaları üretim sırasında Express API'den veri çeker. API çalışmıyorsa bu betik onu başlatır,
// `nuxi generate` bitince kapatır. Çıktı: .output/public
import { spawn } from 'node:child_process'

const apiBase = process.env.NUXT_PUBLIC_API_BASE ?? 'http://localhost:3001/api'

async function apiUp() {
  try {
    const res = await fetch(`${apiBase}/health`)
    return res.ok
  } catch {
    return false
  }
}

function run(args) {
  return spawn(process.execPath, args, { stdio: 'inherit', env: process.env })
}

let api = null
if (await apiUp()) {
  console.log(`API zaten çalışıyor: ${apiBase}`)
} else {
  console.log('API başlatılıyor (tsx server-api/index.ts)...')
  api = run(['node_modules/tsx/dist/cli.mjs', 'server-api/index.ts'])
  let ready = false
  for (let i = 0; i < 40 && !ready; i++) {
    await new Promise((resolve) => setTimeout(resolve, 250))
    ready = await apiUp()
  }
  if (!ready) {
    console.error('API 10 saniyede açılmadı. 3001 portunu kullanan başka bir program var mı?')
    api.kill()
    process.exit(1)
  }
}

const generate = run(['node_modules/@nuxt/cli/bin/nuxi.mjs', 'generate'])
generate.on('exit', (code) => {
  api?.kill()
  process.exit(code ?? 1)
})
