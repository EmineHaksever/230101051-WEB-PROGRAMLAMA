<script setup lang="ts">
// ATOM: Yüzen etiketli giriş kutusu (turna.com arama alanı). Boş ve odaksızken etiket kutunun ortasında 16px durur;
// odaklanınca ya da değer girilince 12px olup üste çıkar. Odakta 2px lacivert halka. Yükseklik 66px.
const model = defineModel<string>({ default: '' })
const emit = defineEmits<{ focus: []; blur: [] }>()
const props = withDefaults(defineProps<{ label: string; placeholder?: string; id?: string }>(), { placeholder: '', id: undefined })
const autoId = useId()
const inputId = computed(() => props.id ?? autoId)
const focused = ref(false)
const input = ref<HTMLInputElement | null>(null)
function onFocus(): void { focused.value = true; emit('focus') }
function onBlur(): void { focused.value = false; emit('blur') }
defineExpose({ focus: () => input.value?.focus() })
</script>

<template>
  <div class="fl" :class="{ 'fl--up': focused || model, 'fl--focus': focused }">
    <label :for="inputId">{{ label }}</label>
    <input :id="inputId" ref="input" v-model="model" type="text" autocomplete="off" :placeholder="focused ? placeholder : ''" @focus="onFocus" @blur="onBlur">
  </div>
</template>

<style scoped>
.fl { position: relative; height: 66px; border-radius: 10px; background: #fff; }
.fl label { position: absolute; left: 21px; top: 21px; z-index: 1; font-size: 16px; line-height: 24px; font-weight: 500; color: var(--c-text-soft); pointer-events: none; transition: top 0.12s, font-size 0.12s, line-height 0.12s; white-space: nowrap; }
.fl--up label { top: 14px; font-size: 12px; line-height: 16px; }
.fl input { width: 100%; height: 100%; border: 0; outline: none; border-radius: 10px; background: transparent; padding: 31.5px 21px 13.5px; font-size: 16px; line-height: 21px; font-weight: 600; color: var(--c-text); text-overflow: ellipsis; }
.fl input::placeholder { font-weight: 500; color: var(--c-text-soft); }
.fl--focus { box-shadow: 0 0 0 2px var(--c-primary); z-index: 2; }
</style>
