// Express API istemcisi. Tüm yanıtlar ApiResponse<T> sarmalayıcısıyla gelir; burada açılır (unwrap).
// apiFetch: store ve olay işleyicilerinde kullanılan tek seferlik istek.
// useApiData: sayfalarda SSR uyumlu veri çekme (useFetch üzerine kurulu, yükleme/hata durumu verir).
import type { ApiErrorBody, ApiResponse } from '~/types'

type QueryValue = string | number | boolean | string[] | undefined
export type ApiQuery = Record<string, QueryValue>

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  return typeof value === 'object' && value !== null && 'error' in value
}

/** Hata nesnesinden kullanıcıya gösterilecek mesaj */
export function apiErrorMessage(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'data' in err) {
    const data = (err as { data: unknown }).data
    if (isApiErrorBody(data)) return data.error.message
  }
  return 'Sunucuya ulaşılamadı. API çalışıyor mu? (npm run api)'
}

/** Boş değerleri sorgudan çıkarır, dizileri virgülle birleştirir */
export function cleanQuery(query: ApiQuery): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {}
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) continue
    out[key] = Array.isArray(value) ? value.join(',') : value
  }
  return out
}

export async function apiFetch<T>(path: string, query: ApiQuery = {}): Promise<T> {
  const { apiBase } = useRuntimeConfig().public
  const res = await $fetch<ApiResponse<T>>(path, { baseURL: apiBase, query: cleanQuery(query) })
  return res.data
}

/** SSR uyumlu veri çekme. key: önbellek anahtarı; query reaktifse değişince yeniden çeker. */
export function useApiData<T>(key: MaybeRefOrGetter<string>, path: MaybeRefOrGetter<string>, query: MaybeRefOrGetter<ApiQuery> = {}) {
  const { apiBase } = useRuntimeConfig().public
  return useFetch(() => toValue(path), {
    key: computed(() => `${toValue(key)}`),
    baseURL: apiBase,
    query: computed(() => cleanQuery(toValue(query))),
    transform: (res: ApiResponse<T>) => res.data
  })
}
