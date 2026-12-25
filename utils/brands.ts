// Logo dosyası bulunan firmalar (public/brands/<slug>.png). Listede olmayan firmada dosya hiç istenmez,
// yerine baş harfler çizilir; böylece konsolda 404 hatası oluşmaz. Yeni logo eklenince adı buraya yazılır.
const brandLogos: ReadonlySet<string> = new Set([
  'ajet', 'avis', 'budget', 'budo', 'efe-tur', 'enterprise', 'erturk-lines', 'europcar', 'garenta', 'ido',
  'metro-turizm', 'nilufer-turizm', 'pamukkale-turizm', 'pegasus', 'sunexpress', 'turk-hava-yollari', 'varan-turizm'
])

export function hasBrandLogo(slug: string): boolean {
  return brandLogos.has(slug)
}
