// Form doğrulama composable'ı: alan kuralları, hata mesajları ve tüm formu doğrulama.
// Kullanım: const { errors, validate, validateField } = useFormValidation(form, { email: [validators.required(), validators.email()] })
import type { FieldValue, FormErrors, FormRules } from '~/types'

export function useFormValidation<T extends Record<string, FieldValue>>(form: T, rules: FormRules<T>) {
  const errors = ref<FormErrors<T>>({})

  function validateField(key: keyof T): boolean {
    const fieldRules = rules[key] ?? []
    for (const rule of fieldRules) {
      const result = rule(form[key])
      if (result !== true) {
        errors.value = { ...errors.value, [key]: result }
        return false
      }
    }
    const next = { ...errors.value }
    delete next[key]
    errors.value = next
    return true
  }

  /** Tüm alanları doğrular; hepsi geçerliyse true */
  function validate(): boolean {
    return (Object.keys(rules) as Array<keyof T>).map((key) => validateField(key)).every(Boolean)
  }

  function clearErrors(): void {
    errors.value = {}
  }

  const isValid = computed(() => Object.keys(errors.value).length === 0)

  return { errors, validate, validateField, clearErrors, isValid }
}
