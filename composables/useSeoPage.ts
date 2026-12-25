// Herkese açık sayfalar için başlık, açıklama ve Open Graph etiketleri (useSeoMeta üzerine).
interface SeoOptions {
  title: MaybeRefOrGetter<string>
  description: MaybeRefOrGetter<string>
  /** Pexels fotoğraf kimliği (Open Graph görseli) */
  photo?: MaybeRefOrGetter<number | undefined>
  type?: 'website' | 'article'
}

export function useSeoPage(options: SeoOptions): void {
  const image = computed(() => {
    const id = toValue(options.photo)
    return id ? pexelsUrl(id, 1200) : undefined
  })
  useSeoMeta({
    title: () => toValue(options.title),
    description: () => toValue(options.description),
    ogTitle: () => `${toValue(options.title)} · Turna Klon`,
    ogDescription: () => toValue(options.description),
    ogImage: () => image.value,
    ogType: options.type ?? 'website',
    ogSiteName: 'Turna Klon (ders projesi)',
    ogLocale: 'tr_TR',
    twitterCard: 'summary_large_image'
  })
}
