// Express uygulaması: CORS, JSON, /api altındaki uçlar ve hata yakalayıcılar.
// json-server gibi hazır bir araç kullanılmaz; uçlar routes/ klasöründe elle yazılmıştır.
import cors from 'cors'
import express, { type Express } from 'express'
import { db } from './lib/db'
import { errorHandler, notFoundHandler } from './lib/errors'
import { ok } from './lib/respond'
import { catalogRouter } from './routes/catalog'
import { marketingRouter } from './routes/marketing'
import { productsRouter } from './routes/products'
import { searchRouter } from './routes/search'

export function createApp(): Express {
  const app = express()
  app.disable('x-powered-by')
  app.use(cors({ origin: true }))
  app.use(express.json())

  // GET /api/health -> sunucu ayakta mı, kaç kayıt var
  app.get('/api/health', (_req, res) => {
    ok(res, { status: 'ok', products: db.products.length, categories: db.categories.length, brands: db.brands.length })
  })

  app.use('/api', productsRouter, catalogRouter, marketingRouter, searchRouter)
  app.use(notFoundHandler)
  app.use(errorHandler)
  return app
}
