// Tutarlı hata yanıtları: her hata { error: { status, code, message, details? } } biçiminde döner.
import type { NextFunction, Request, Response } from 'express'
import type { ApiErrorBody, ApiErrorCode } from '../../types/api'

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: ApiErrorCode,
    message: string,
    public readonly details?: string[]
  ) {
    super(message)
  }
}

export const badRequest = (message: string, details?: string[]): HttpError => new HttpError(400, 'BAD_REQUEST', message, details)
export const notFound = (message: string): HttpError => new HttpError(404, 'NOT_FOUND', message)

/** Tanımsız adresler için 404 */
export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(notFound(`Uç bulunamadı: ${req.method} ${req.path}`))
}

/** Son hata yakalayıcı: HttpError'ları olduğu gibi, diğerlerini 500 olarak döner */
export function errorHandler(err: unknown, _req: Request, res: Response<ApiErrorBody>, _next: NextFunction): void {
  const httpError = err instanceof HttpError ? err : new HttpError(500, 'INTERNAL_ERROR', 'Sunucuda beklenmeyen bir hata oluştu')
  if (!(err instanceof HttpError)) console.error(err)
  res.status(httpError.status).json({
    error: { status: httpError.status, code: httpError.code, message: httpError.message, ...(httpError.details ? { details: httpError.details } : {}) }
  })
}
