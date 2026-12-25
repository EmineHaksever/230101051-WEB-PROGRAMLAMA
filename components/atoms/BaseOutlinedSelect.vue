<script setup lang="ts">
// ATOM: BaseOutlinedInput ile aynı görünümde açılır liste (rezervasyon formundaki Gün / Ay / Yıl kutuları).
const model = defineModel<string>({ default: '' })
const props = withDefaults(defineProps<{ label: string; options: Array<{ value: string; label: string }>; id?: string; invalid?: boolean }>(), { id: undefined, invalid: false })
const emit = defineEmits<{ blur: [] }>()
const autoId = useId()
const selectId = computed(() => props.id ?? autoId)
</script>

<template>
  <div class="os" :class="{ 'os--up': model, 'os--bad': invalid }">
    <select :id="selectId" v-model="model" :aria-invalid="invalid || undefined" @blur="emit('blur')">
      <option value="" disabled hidden />
      <option v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</option>
    </select>
    <label :for="selectId">{{ label }}</label>
    <svg class="icon os__chev" width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path :d="icons.chevronDown" /></svg>
  </div>
</template>

<style scoped>
.os { position: relative; }
.os select { appearance: none; display: block; width: 100%; height: 56px; padding: 16px 40px 16px 16px; border: 1px solid var(--c-border-strong); border-radius: 8px; background: #fff; font-size: 16px; line-height: 24px; color: var(--c-text); outline: none; cursor: pointer; }
.os select:focus { border-color: var(--c-primary); box-shadow: 0 0 0 1px var(--c-primary); }
.os label { position: absolute; left: 12px; top: 16px; padding: 0 4px; background: #fff; font-size: 16px; line-height: 24px; color: var(--c-text-soft); pointer-events: none; transition: top 0.12s, font-size 0.12s; }
.os--up label, .os select:focus + label { top: -8px; font-size: 12px; line-height: 16px; color: var(--c-text); }
.os--bad select { border-color: var(--c-danger); }
.os--bad label { color: var(--c-danger); }
.os__chev { position: absolute; right: 14px; top: 18px; color: var(--c-text-soft); pointer-events: none; }
</style>
