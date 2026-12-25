<script setup lang="ts">
// ATOM: Çerçeveli, etiketi kenara kayan giriş kutusu (turna.com'daki giriş, kayıt, rezervasyon ve iletişim formları).
// Boşken etiket kutunun içinde 16px gri durur; odaklanınca ya da yazılınca üst çizginin üstüne 12px olarak kayar.
// type="password" ise sağda göster/gizle düğmesi çıkar. `textarea` ile çok satırlı kullanılır.
const model = defineModel<string>({ default: '' })
const props = withDefaults(defineProps<{
  label: string; type?: string; id?: string; invalid?: boolean; autocomplete?: string; maxlength?: number; textarea?: boolean; disabled?: boolean; placeholder?: string
}>(), { type: 'text', id: undefined, invalid: false, autocomplete: undefined, maxlength: undefined, textarea: false, disabled: false, placeholder: '' })
const emit = defineEmits<{ blur: [] }>()
const autoId = useId()
const inputId = computed(() => props.id ?? autoId)
const focused = ref(false)
const show = ref(false)
const realType = computed(() => (props.type === 'password' && show.value ? 'text' : props.type))
function onBlur(): void { focused.value = false; emit('blur') }
</script>

<template>
  <div class="oi" :class="{ 'oi--up': focused || model || placeholder, 'oi--focus': focused, 'oi--bad': invalid, 'oi--area': textarea, 'oi--off': disabled, 'oi--pw': type === 'password' }">
    <textarea v-if="textarea" :id="inputId" v-model="model" :maxlength="maxlength" :disabled="disabled" :aria-invalid="invalid || undefined" rows="5" @focus="focused = true" @blur="onBlur" />
    <input v-else :id="inputId" v-model="model" :type="realType" :autocomplete="autocomplete" :maxlength="maxlength" :disabled="disabled" :placeholder="placeholder" :aria-invalid="invalid || undefined" @focus="focused = true" @blur="onBlur">
    <label :for="inputId">{{ label }}</label>
    <button v-if="type === 'password'" type="button" class="oi__eye" :aria-label="show ? 'Şifreyi gizle' : 'Şifreyi göster'" @click="show = !show"><svg class="icon" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path :d="show ? icons.eye : icons.eyeOff" /></svg></button>
  </div>
</template>

<style scoped>
/* turna.com: 56px yükseklik, 1px #d0d0dc çerçeve, 8px köşe, 16px iç boşluk, etiket 16px gri */
.oi { position: relative; }
.oi input, .oi textarea { display: block; width: 100%; height: 56px; padding: 16px; border: 1px solid var(--c-border-strong); border-radius: 8px; background: #fff; font-size: 16px; line-height: 24px; color: var(--c-text); outline: none; transition: border-color 0.15s, box-shadow 0.15s; }
.oi textarea { height: 130px; resize: vertical; padding-top: 18px; }
.oi--pw input { padding-right: 48px; }
.oi label { position: absolute; left: 12px; top: 16px; padding: 0 4px; background: #fff; font-size: 16px; line-height: 24px; color: var(--c-text-soft); pointer-events: none; transition: top 0.12s, font-size 0.12s, line-height 0.12s; max-width: calc(100% - 24px); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.oi--up label { top: -8px; font-size: 12px; line-height: 16px; color: var(--c-text); }
.oi--focus input, .oi--focus textarea { border-color: var(--c-primary); box-shadow: 0 0 0 1px var(--c-primary); }
.oi--bad input, .oi--bad textarea { border-color: var(--c-danger); }
.oi--bad label { color: var(--c-danger); }
.oi--off input { background: var(--c-bg-soft); color: var(--c-text-soft); cursor: not-allowed; }
.oi--off label { background: linear-gradient(#fff 50%, var(--c-bg-soft) 50%); }
.oi__eye { position: absolute; right: 16px; top: 16px; width: 20px; height: 24px; padding: 0; border: 0; background: none; color: var(--c-text-soft); display: grid; place-items: center; }
</style>
