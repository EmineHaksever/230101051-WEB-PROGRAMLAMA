// UI store: bildirimler (toast), açık modal ve çekmece (drawer) durumu, çerez tercihi.
import { defineStore } from 'pinia'
import type { DrawerName, ModalName, Toast, ToastType } from '~/types'

export const useUiStore = defineStore('ui', () => {
  const toasts = ref<Toast[]>([])
  const modal = ref<ModalName | null>(null)
  const drawer = ref<DrawerName | null>(null)
  /** Hızlı önizleme penceresinde gösterilen ürün */
  const quickViewProductId = ref('')
  /** Adres penceresinde düzenlenen adres (boşsa yeni adres) */
  const editingAddressId = ref('')
  /** Giriş penceresinden sonra gidilecek adres */
  const loginRedirect = ref('')
  /** Giriş penceresi hangi formla açılsın (header'dan: kayıt; favori/yorum gibi işlemlerden: giriş) */
  const loginMode = ref<'login' | 'register'>('login')
  const cookieChoice = ref<'all' | 'necessary' | ''>('')
  let nextToastId = 1

  function toast(message: string, type: ToastType = 'success', timeout = 3500): void {
    const id = nextToastId++
    toasts.value.push({ id, type, message })
    if (import.meta.client) window.setTimeout(() => dismissToast(id), timeout)
  }
  function dismissToast(id: number): void {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  function openModal(name: ModalName): void {
    drawer.value = null
    modal.value = name
  }
  function closeModal(): void {
    modal.value = null
  }
  function openQuickView(productId: string): void {
    quickViewProductId.value = productId
    openModal('quickView')
  }
  function openAddressModal(addressId = ''): void {
    editingAddressId.value = addressId
    openModal('address')
  }
  function openLogin(redirect = '', mode: 'login' | 'register' = 'login'): void {
    loginRedirect.value = redirect
    loginMode.value = mode
    openModal('login')
  }

  function openDrawer(name: DrawerName): void {
    modal.value = null
    drawer.value = name
  }
  function closeDrawer(): void {
    drawer.value = null
  }
  function toggleDrawer(name: DrawerName): void {
    if (drawer.value === name) closeDrawer()
    else openDrawer(name)
  }

  function loadCookieChoice(): void {
    if (!import.meta.client) return
    const saved = localStorage.getItem('turna-nuxt:cookies')
    cookieChoice.value = saved === 'all' || saved === 'necessary' ? saved : ''
  }
  function setCookieChoice(choice: 'all' | 'necessary'): void {
    cookieChoice.value = choice
    if (import.meta.client) localStorage.setItem('turna-nuxt:cookies', choice)
  }

  return {
    toasts, modal, drawer, quickViewProductId, editingAddressId, loginRedirect, loginMode, cookieChoice,
    toast, dismissToast, openModal, closeModal, openQuickView, openAddressModal, openLogin,
    openDrawer, closeDrawer, toggleDrawer, loadCookieChoice, setCookieChoice
  }
})
