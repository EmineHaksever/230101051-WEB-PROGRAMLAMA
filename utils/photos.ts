// Fotoğraf adresleri: otel fotoğrafları turna.com'dan (güncel ödev belgesi ürün fotoğraflarına izin verir), diğerleri Pexels'teki ücretsiz lisanslı fotoğraflar (https://www.pexels.com/license/).
// Önce public/images içindeki yerel kopya (npm run images ile indirilir), yoksa Pexels CDN denenir (BaseImage atomu).

export function pexelsUrl(id: number, width = 800): string {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`
}

// 900000000 ve üstü numaralar turna.com otel fotoğraflarıdır (public/images/turna/hotels; kaynaklar scripts/turna-hotel-photos.json).
export const TURNA_PHOTO_BASE = 900000000

export function localPhotoUrl(id: number): string {
  return id >= TURNA_PHOTO_BASE ? `/images/turna/hotels/${id}.jpg` : `/images/px-${id}.jpg`
}
