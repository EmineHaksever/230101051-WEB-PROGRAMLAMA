// Arka uç hatalarını Türkçe mesaja çeviren yardımcıyı bileşenlere açar.
import { authErrorMessage } from '~/services/backend'

export function authErrorMessageOf(err: unknown): string {
  return authErrorMessage(err)
}
