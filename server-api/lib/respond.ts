// Başarılı yanıt yardımcısı: veriyi ApiResponse<T> sarmalayıcısıyla gönderir.
import type { Response } from 'express'
import type { ApiResponse } from '../../types/api'

export function ok<T>(res: Response, data: T): void {
  const body: ApiResponse<T> = { data }
  res.json(body)
}
