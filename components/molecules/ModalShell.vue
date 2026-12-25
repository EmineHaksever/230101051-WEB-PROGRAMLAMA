<script setup lang="ts">
// MOLEKÜL: Modal pencere kabuğu (turna.com düzeni). %50 siyah arka plan, 16px köşeli beyaz kutu, 0 8px 30px gölge.
// Varsayılan: ortalanmış 18px başlık ve sağda X, altında çizgi. `plain` verilirse başlık şeridi çizilmez,
// yalnızca sağ üstte X kalır (giriş/kayıt penceresi gibi başlığı içerikte olanlar için).
const props = withDefaults(defineProps<{ open: boolean; title: string; width?: string; plain?: boolean }>(), { width: '486px', plain: false })
const emit = defineEmits<{ close: [] }>()
function onKey(e: KeyboardEvent): void {
  if (e.key === 'Escape' && props.open) emit('close')
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="open" class="modal" @click.self="emit('close')">
        <section class="modal__box" :class="{ 'modal__box--plain': plain }" role="dialog" aria-modal="true" :aria-label="title" :style="{ maxWidth: width }">
          <header v-if="!plain" class="modal__head">
            <h2>{{ title }}</h2>
            <button type="button" class="modal__x" aria-label="Kapat" @click="emit('close')"><BaseIcon name="close" :size="23" /></button>
          </header>
          <button v-else type="button" class="modal__x modal__x--plain" aria-label="Kapat" @click="emit('close')"><BaseIcon name="close" :size="24" /></button>
          <div class="modal__body"><slot /></div>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal { position: fixed; inset: 0; z-index: 100; background: rgba(0, 0, 0, 0.5); display: grid; place-items: center; padding: 16px; }
.modal__box { position: relative; width: 100%; max-height: calc(100vh - 32px); overflow: auto; background: #fff; border-radius: 16px; box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15); }
.modal__head { position: sticky; top: 0; z-index: 1; background: #fff; display: grid; place-items: center; padding: 20px 16px; border-bottom: 1px solid #e9e9ea; }
.modal__head h2 { font-size: 18px; line-height: 27px; font-weight: 600; color: var(--c-text); }
.modal__x { position: absolute; right: 14px; top: 21px; width: 23px; height: 23px; padding: 0; border: 0; background: none; display: grid; place-items: center; color: var(--c-text); }
.modal__x--plain { right: 24px; top: 16px; width: 25px; height: 24px; z-index: 2; }
.modal__body { padding: 16px 24px 20px; }
@media (max-width: 767px) { .modal { place-items: end center; padding: 0; } .modal__box { border-radius: 16px 16px 0 0; max-width: 100% !important; } }
</style>
