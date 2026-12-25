<script setup lang="ts">
// ATOM: Onay kutusu (etiket slot ile verilir).
const model = defineModel<boolean>({ default: false })
withDefaults(defineProps<{ id?: string; invalid?: boolean }>(), { id: undefined, invalid: false })
</script>

<template>
  <label class="cb" :class="{ 'cb--invalid': invalid }">
    <input :id="id" v-model="model" type="checkbox">
    <span class="cb__box"><svg class="icon" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path :d="icons.check" /></svg></span>
    <span class="cb__label"><slot /></span>
  </label>
</template>

<style scoped>
.cb { position: relative; display: inline-flex; align-items: flex-start; gap: 10px; cursor: pointer; font-size: 14px; line-height: 1.4; }
.cb input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.cb__box { width: 20px; height: 20px; flex-shrink: 0; border: 1.5px solid #b9b9cc; border-radius: 5px; display: grid; place-items: center; color: transparent; background: #fff; transition: all 0.15s; }
.cb input:checked + .cb__box { background: var(--c-purple); border-color: var(--c-purple); color: #fff; }
.cb input:focus-visible + .cb__box { box-shadow: 0 0 0 3px var(--c-purple-light); }
.cb--invalid .cb__box { border-color: var(--c-danger); }
</style>
