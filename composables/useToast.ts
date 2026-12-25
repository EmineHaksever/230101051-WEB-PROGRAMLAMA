// Bildirim (toast) kısayolları: useToast().success('Sepete eklendi')
export function useToast() {
  const ui = useUiStore()
  return {
    success: (message: string) => ui.toast(message, 'success'),
    error: (message: string) => ui.toast(message, 'error', 5000),
    info: (message: string) => ui.toast(message, 'info'),
    warning: (message: string) => ui.toast(message, 'warning')
  }
}
