// Arayüz durumu tipleri (ui store).
export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface Toast {
  id: number
  type: ToastType
  message: string
}

export type ModalName = 'login' | 'address' | 'quickView' | 'bookingLookup' | 'currency'
export type DrawerName = 'miniCart' | 'mobileMenu' | 'mobileFilter'

export interface NavItem {
  label: string
  to: string
  icon?: string
}

export interface FooterColumn {
  title: string
  links: NavItem[]
}

export interface StepItem {
  label: string
  to: string
}

/** Yolcu/konuk seçim penceresindeki bir satır (PassengerPicker) */
export interface PassengerRow {
  key: string
  label: string
  sub?: string
  min: number
  max: number
}
