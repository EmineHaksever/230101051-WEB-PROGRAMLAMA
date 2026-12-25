// Etkin arka ucu (Firebase ya da demo) verir. Yalnızca tarayıcıda kullanılabilir.
import type { Backend } from '~/services/backend'

export function useBackend(): Backend {
  const backend = useNuxtApp().$backend as Backend | undefined
  if (!backend) throw new Error('Arka uç yalnızca tarayıcıda kullanılabilir (firebase.client.ts eklentisi).')
  return backend
}
