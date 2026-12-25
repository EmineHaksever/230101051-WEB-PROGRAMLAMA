// Form doğrulama tipleri (useFormValidation composable'ı kullanır).
export type FieldValue = string | number | boolean

/** Kural: geçerliyse true, değilse hata mesajı döner */
export type ValidationRule = (value: FieldValue) => true | string

export type FormRules<T> = Partial<Record<keyof T, ValidationRule[]>>
export type FormErrors<T> = Partial<Record<keyof T, string>>
