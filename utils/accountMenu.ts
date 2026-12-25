// Hesap menüsü: kullanıcı menüsü (UserMenuPanel: header, ödeme, mobil menü) ve Hesabım sayfalarının sol menüsü aynı adresleri buradan alır.
import type { IconName } from './icons'

export interface AccountLink { label: string; to: string; icon: IconName }

const account: AccountLink = { label: 'Hesabım', to: '/hesabim', icon: 'account' }
const trips: AccountLink = { label: 'Seyahatlerim', to: '/hesabim/siparislerim', icon: 'suitcase' }
const passengers: AccountLink = { label: 'Yolcularım', to: '/hesabim/yolcularim', icon: 'idCard' }
const cards: AccountLink = { label: 'Kayıtlı Kartlarım', to: '/hesabim/kartlarim', icon: 'card' }
const points: AccountLink = { label: 'Puan Detayları', to: '/hesabim/puan-detaylari', icon: 'pointsCard' }
const billing: AccountLink = { label: 'Fatura Bilgilerim', to: '/hesabim/adreslerim', icon: 'document' }
const alarms: AccountLink = { label: 'Fiyat Alarmlarım', to: '/hesabim/fiyat-alarmlarim', icon: 'alarm' }
const favorites: AccountLink = { label: 'Favorilerim', to: '/hesabim/favorilerim', icon: 'heartOutline' }
// Üyeye özel liste; herkese açık /kampanyalar sayfasına sol ikon şeridi, mobil menü ve footer gider
const campaigns: AccountLink = { label: 'Kampanyalar', to: '/hesabim/promosyonlar', icon: 'tag' }

/** Kullanıcı açılır menüsü (sonuna "Çıkış Yap" eklenir) */
export const accountDropdownLinks: AccountLink[] = [account, trips, cards, points, billing, alarms, favorites, campaigns]
/** Hesabım sayfalarının sol menüsü */
export const accountSideLinks: AccountLink[] = [account, trips, passengers, cards, points, billing, alarms, favorites, campaigns]
