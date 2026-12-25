<script setup lang="ts">
// ORGANİZMA: Tüm listeleme sayfalarının sol filtre sütunu (uçuş, otel, otobüs, kategori, arama, marka).
// Masaüstünde sütun, 991px ve altında "Filtrele" düğmesiyle açılan çekmece. Filtre grupları slot ile verilir.
withDefaults(defineProps<{ total: number; activeCount: number; flat?: boolean }>(), { flat: false })
const emit = defineEmits<{ clear: [] }>()
const ui = useUiStore()
const open = computed(() => ui.drawer === 'mobileFilter')
useScrollLock(open)
// Çekmece açıkken sayfadan çıkılırsa sonraki listede açık kalmasın
onBeforeUnmount(() => { if (open.value) ui.closeDrawer() })
</script>

<template>
  <div class="fsb">
    <BaseButton variant="outline" size="sm" icon="filter" class="fsb__open" @click="ui.openDrawer('mobileFilter')">Filtrele<template v-if="activeCount"> ({{ activeCount }})</template></BaseButton>
    <aside class="fsb__side" :class="{ 'fsb__side--flat': flat }" aria-label="Filtreler">
      <div v-if="!flat || activeCount" class="fsb__head">
        <strong>Filtreler</strong>
        <button v-if="activeCount" type="button" @click="emit('clear')">Temizle ({{ activeCount }})</button>
      </div>
      <!-- Gruplar tek yerde çizilir: çekmece açıkken sütundakiler kalkar, aynı id ve radio adları çakışmaz -->
      <slot v-if="!open" />
    </aside>
    <ClientOnly>
      <DrawerShell :open="open" title="Filtrele" side="left" @close="ui.closeDrawer()">
        <div class="fsb__drawer"><slot /></div>
        <template #footer>
          <BaseButton v-if="activeCount" block variant="secondary" @click="emit('clear')">Filtreleri temizle</BaseButton>
          <BaseButton block @click="ui.closeDrawer()">{{ total }} sonucu göster</BaseButton>
        </template>
      </DrawerShell>
    </ClientOnly>
  </div>
</template>

<style scoped>
.fsb { min-width: 0; }
.fsb__side { background: #fff; border: 1px solid var(--c-border); border-radius: 12px; padding: 16px; }
.fsb__side--flat { background: none; border: 0; padding: 0; }
.fsb__head { display: flex; justify-content: space-between; align-items: center; min-height: 24px; margin-bottom: 16px; }
.fsb__head strong { font-size: 17px; }
.fsb__head button { border: 0; background: none; padding: 0; font-size: 13px; font-weight: 600; color: var(--c-primary); }
.fsb__open { display: none; }
.fsb__drawer { padding-top: 12px; }
@media (max-width: 991px) {
  .fsb__side { display: none; }
  .fsb__open { display: inline-flex; width: 100%; }
}
</style>
