// Bir değerin gecikmeli kopyası: kullanıcı yazmayı bırakınca (varsayılan 300 ms) güncellenir.
// Arama kutusunda her tuşta API'ye istek atılmasını önler.
export function useDebounce<T>(source: Ref<T>, delay = 300): Ref<T> {
  const debounced = ref(source.value) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | undefined
  watch(source, (value) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      debounced.value = value
    }, delay)
  })
  onScopeDispose(() => {
    if (timer) clearTimeout(timer)
  })
  return debounced
}
