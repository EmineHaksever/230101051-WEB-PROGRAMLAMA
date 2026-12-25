// Sayfa meta alanları (definePageMeta). sideRail: default şablonda soldaki ikon şeridini gösterir.
declare module '#app' {
  interface PageMeta {
    sideRail?: boolean
  }
}

export {}
