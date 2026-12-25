// Modal ya da çekmece açıkken sayfanın arkada kaymasını engeller.
export function useScrollLock(active: MaybeRefOrGetter<boolean>): void {
  if (!import.meta.client) return
  watch(
    () => toValue(active),
    (locked) => {
      document.body.style.overflow = locked ? 'hidden' : ''
    },
    { immediate: true }
  )
  onScopeDispose(() => {
    document.body.style.overflow = ''
  })
}
