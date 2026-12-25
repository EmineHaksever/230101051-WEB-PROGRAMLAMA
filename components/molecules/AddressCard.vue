<script setup lang="ts">
// MOLEKÜL: Kayıtlı adres kartı (düzenle / sil / varsayılan yap). Seçim modunda radyo gibi davranır.
import type { Address } from '~/types'

withDefaults(defineProps<{ address: Address; selectable?: boolean; selected?: boolean }>(), { selectable: false, selected: false })
defineEmits<{ edit: []; remove: []; select: []; makeDefault: [] }>()
</script>

<template>
  <article class="ac" :class="{ 'ac--sel': selected }" @click="selectable && $emit('select')">
    <header>
      <strong><BaseIcon name="home" :size="18" />{{ address.title }}</strong>
      <BaseBadge v-if="address.isDefault" tone="success">Varsayılan</BaseBadge>
    </header>
    <p>{{ address.fullName }} · {{ address.phone }}</p>
    <p class="muted">{{ address.line }}, {{ address.district }} / {{ address.city }} {{ address.postalCode }}</p>
    <p v-if="address.invoiceType === 'kurumsal'" class="muted">Kurumsal fatura: {{ address.companyName }} (VKN {{ address.taxNumber }})</p>
    <footer v-if="!selectable">
      <button type="button" @click="$emit('edit')"><BaseIcon name="edit" :size="16" />Düzenle</button>
      <button v-if="!address.isDefault" type="button" @click="$emit('makeDefault')"><BaseIcon name="check" :size="16" />Varsayılan yap</button>
      <button type="button" class="ac__del" @click="$emit('remove')"><BaseIcon name="trash" :size="16" />Sil</button>
    </footer>
  </article>
</template>

<style scoped>
.ac { border: 1.5px solid var(--c-border); border-radius: var(--radius); padding: 16px; display: flex; flex-direction: column; gap: 6px; background: #fff; font-size: 14px; }
.ac--sel { border-color: var(--c-purple); background: var(--c-purple-light); }
.ac header { display: flex; justify-content: space-between; align-items: center; }
.ac strong { display: inline-flex; align-items: center; gap: 6px; }
.ac footer { display: flex; gap: 14px; margin-top: 6px; flex-wrap: wrap; }
.ac footer button { display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; padding: 0; color: var(--c-primary); font-weight: 600; font-size: 13px; }
.ac footer .ac__del { color: var(--c-danger); }
</style>
