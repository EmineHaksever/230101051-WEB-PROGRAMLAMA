<script setup lang="ts">
// ORGANİZMA: Dil / Para Birimi penceresi (header'daki bayrak + TRY). Demo projede yalnızca Türkçe ve Türk lirası vardır;
// diğer seçenekler görünür ama seçilemez.
const ui = useUiStore()
const open = computed(() => ui.modal === 'currency')
useScrollLock(open)
const languages = [{ code: 'tr', label: 'Türkçe', on: true }, { code: 'en', label: 'English', on: false }]
const currencies = [{ code: 'TRY', label: 'Türk Lirası', on: true }, { code: 'USD', label: 'Amerikan Doları', on: false }, { code: 'EUR', label: 'Euro', on: false }]
</script>

<template>
  <ModalShell :open="open" title="Dil / Para Birimi" @close="ui.closeModal()">
    <div class="cm">
      <fieldset>
        <legend>Dil</legend>
        <label v-for="l in languages" :key="l.code" class="cm__opt" :class="{ off: !l.on }">
          <input type="radio" name="cm-lang" :checked="l.on" :disabled="!l.on"><span>{{ l.label }}</span><small v-if="!l.on">Demo projede yok</small>
        </label>
      </fieldset>
      <fieldset>
        <legend>Para Birimi</legend>
        <label v-for="c in currencies" :key="c.code" class="cm__opt" :class="{ off: !c.on }">
          <input type="radio" name="cm-cur" :checked="c.on" :disabled="!c.on"><span><b>{{ c.code }}</b> · {{ c.label }}</span><small v-if="!c.on">Demo projede yok</small>
        </label>
      </fieldset>
      <button type="button" class="cm__btn" @click="ui.closeModal()">Uygula</button>
    </div>
  </ModalShell>
</template>

<style scoped>
.cm { display: flex; flex-direction: column; gap: 20px; }
fieldset { border: 0; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; }
legend { font-size: 16px; font-weight: 600; color: var(--c-text); margin-bottom: 8px; }
.cm__opt { display: flex; align-items: center; gap: 10px; min-height: 48px; padding: 0 14px; border: 1px solid var(--c-border); border-radius: 10px; font-size: 15px; cursor: pointer; }
.cm__opt:has(input:checked) { border-color: var(--c-primary); background: #f2f2f9; color: var(--c-primary); }
.cm__opt.off { cursor: not-allowed; color: var(--c-text-muted); }
.cm__opt small { margin-left: auto; font-size: 12px; }
.cm__opt input { accent-color: var(--c-primary); width: 18px; height: 18px; margin: 0; }
.cm__btn { height: 48px; border: 0; border-radius: 10px; background: var(--c-primary); color: #fff; font-size: 16px; font-weight: 500; }
</style>
