<script setup lang="ts">
// MOLEKÜL: Nereden/Nereye öneri kutusu (turna.com düzeni). Boşken öne çıkan yerler ve "Popüler Şehirler" düğmeleri;
// yazı yazılınca eşleşen şehir (konum ikonu) ve havalimanları (uçak ikonu), sağda kodları. Yalnızca prop/emit.
import type { PlaceOption } from '~/utils/places'

const props = withDefaults(defineProps<{ query: string; results: PlaceOption[]; featured?: PlaceOption[]; featuredTitle?: string; popular?: string[] }>(), {
  featured: () => [], featuredTitle: 'Popüler Havalimanları', popular: () => []
})
const emit = defineEmits<{ select: [place: PlaceOption]; pickCity: [city: string] }>()
const searching = computed(() => props.query.trim().length > 0)
const icon = (p: PlaceOption): 'pin' | 'plane' | 'ship' => (p.kind === 'airport' ? 'plane' : p.kind === 'port' ? 'ship' : 'pin')
</script>

<template>
  <div class="pd" role="listbox" @mousedown.prevent>
    <template v-if="searching">
      <button v-for="p in results" :key="p.label + p.kind" type="button" role="option" class="pd__row" @click="emit('select', p)">
        <span class="pd__main">
          <BaseIcon :name="icon(p)" :size="18" />
          <span class="pd__txt"><strong>{{ p.name }}</strong><small>{{ p.detail }}</small></span>
        </span>
        <span v-if="p.code" class="pd__code">{{ p.code }}</span>
      </button>
      <p v-if="!results.length" class="pd__empty">"{{ query }}" için sonuç bulunamadı.</p>
    </template>
    <template v-else>
      <div v-if="featured.length">
        <span class="pd__title">{{ featuredTitle }}</span>
        <button v-for="p in featured" :key="p.label" type="button" role="option" class="pd__row pd__row--feat" @click="emit('select', p)">
          <span class="pd__main">
            <BaseIcon :name="icon(p)" :size="18" />
            <span class="pd__txt"><strong>{{ p.label }}</strong><small>{{ p.city }}, {{ p.detail }}{{ p.kind === 'airport' ? ` - ${p.name} (${p.code})` : '' }}</small></span>
          </span>
        </button>
      </div>
      <div v-if="popular.length" class="pd__pop">
        <span class="pd__title pd__title--in">Popüler Şehirler</span>
        <div class="pd__chips"><button v-for="c in popular" :key="c" type="button" @click="emit('pickCity', c)">{{ c }}</button></div>
      </div>
    </template>
  </div>
</template>

<style scoped>
/* turna.com ölçüleri: 475px genişlik, 10px köşe, 0 16px 50px gölge; satırlar 14px, başlıklar gri 14px, düğmeler 38px */
.pd { position: absolute; top: calc(100% + 8px); left: 0; z-index: 30; width: 475px; max-width: calc(100vw - 32px); background: #fff; border-radius: 10px; box-shadow: 0 16px 50px 2px rgba(20, 20, 20, 0.2); padding-bottom: 16px; text-align: left; }
.pd__title { display: block; padding: 20px 20px 0; font-size: 14px; line-height: 20px; color: #6a7282; }
.pd__title--in { padding: 0; }
.pd__row { width: 100%; display: flex; align-items: flex-start; justify-content: space-between; gap: 24px; padding: 16px 20px 0; border: 0; background: none; text-align: left; color: var(--c-text); }
.pd__row--feat { padding-top: 8px; }
.pd__row:hover strong { color: var(--c-primary); }
.pd__main { display: flex; align-items: center; gap: 16px; min-width: 0; }
.pd__main > .icon { color: var(--c-text); }
.pd__txt { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.pd__txt strong { font-size: 14px; line-height: 20px; font-weight: 600; }
.pd__txt small { font-size: 14px; line-height: 20px; color: var(--c-text-soft); }
.pd__code { font-size: 14px; line-height: 20px; color: var(--c-text); }
.pd__empty { padding: 20px 20px 4px; font-size: 14px; color: var(--c-text-soft); }
.pd__pop { padding: 20px 20px 4px; display: flex; flex-direction: column; gap: 8px; }
.pd__chips { display: flex; flex-wrap: wrap; gap: 12px; }
.pd__chips button { height: 38px; padding: 0 12px; border: 1px solid var(--c-border-strong); border-radius: 10px; background: #fff; font-size: 16px; color: var(--c-text); }
.pd__chips button:hover { border-color: var(--c-primary); color: var(--c-primary); }
</style>
