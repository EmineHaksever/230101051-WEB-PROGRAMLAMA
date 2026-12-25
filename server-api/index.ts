// Express API'yi başlatır: npm run api  ->  http://localhost:3001/api
import { createApp } from './app'

const port = Number(process.env.API_PORT ?? 3001)

createApp().listen(port, () => {
  console.log(`Turna Klon API hazır: http://localhost:${port}/api  (örnek: /api/products?type=hotel&sort=price-asc)`)
})
