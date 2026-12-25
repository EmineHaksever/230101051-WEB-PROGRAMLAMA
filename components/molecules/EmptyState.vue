<script setup lang="ts">
// MOLEKÜL: Boş durum (sonuç yok, sepet boş, favori yok). İsteğe bağlı eylem düğmesi.
import type { IconName } from '~/utils/icons'

withDefaults(defineProps<{ icon?: IconName; title: string; text?: string; actionLabel?: string; actionTo?: string }>(), { icon: 'search', text: '', actionLabel: '', actionTo: '' })
defineEmits<{ action: [] }>()
</script>

<template>
  <div class="es">
    <span class="es__icon"><BaseIcon :name="icon" :size="40" /></span>
    <h3>{{ title }}</h3>
    <p v-if="text">{{ text }}</p>
    <BaseButton v-if="actionLabel && actionTo" :to="actionTo">{{ actionLabel }}</BaseButton>
    <BaseButton v-else-if="actionLabel" @click="$emit('action')">{{ actionLabel }}</BaseButton>
    <slot />
  </div>
</template>

<style scoped>
.es { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 10px; padding: 48px 20px; }
.es__icon { width: 84px; height: 84px; border-radius: 50%; background: var(--c-purple-light); color: var(--c-purple); display: grid; place-items: center; margin-bottom: 6px; }
.es h3 { font-size: 20px; }
.es p { color: var(--c-text-soft); max-width: 420px; }
</style>
