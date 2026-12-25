// Tarayıcıda süzülen listelerin (uçuş, otel, otobüs) filtrelerini adres çubuğunda tutar.
// Çoklu seçimler virgülle ayrılır: ?firma=ajet,thy. Sunucuda süzülen listeler useListingQuery kullanır.
export function useQueryFilters() {
  const route = useRoute()

  /** Tek değerli filtre; yoksa boş metin */
  function get(key: string): string {
    const value = route.query[key]
    return typeof value === 'string' ? value : ''
  }
  /** Çok değerli filtre */
  function list(key: string): string[] {
    return get(key).split(',').filter(Boolean)
  }
  /** Verilen alanları değiştirir; boş değerler adresten silinir */
  async function set(patch: Record<string, string>): Promise<void> {
    const next: Record<string, string> = {}
    for (const [key, value] of Object.entries({ ...route.query, ...patch })) if (typeof value === 'string' && value) next[key] = value
    await navigateTo({ path: route.path, query: next }, { replace: true })
  }
  function toggle(key: string, value: string): Promise<void> {
    const values = list(key)
    return set({ [key]: (values.includes(value) ? values.filter((v) => v !== value) : [...values, value]).join(',') })
  }
  function clear(keys: string[]): Promise<void> {
    return set(Object.fromEntries(keys.map((key) => [key, ''])))
  }

  return { get, list, set, toggle, clear }
}
