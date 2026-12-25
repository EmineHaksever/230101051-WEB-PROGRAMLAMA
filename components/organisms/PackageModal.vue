<script setup lang="ts">
// ORGANİZMA: "Gidiş paketini seçin" penceresi (turna.com düzeni). Uçuşun üç tarife paketi (ürün varyantları) yan yana;
// ortadaki "Önerilen" etiketli. Özellikler "Bagaj" ve "Diğer" diye ayrılır, altta ilk pakete göre fark (+X TL).
// "Seç ve İlerle": seçilen paket yolcu sayısı kadar sepete eklenir ve ödeme adımına geçilir (giriş yoksa önce giriş).
// Böylece Turna'daki akış korunurken yönergedeki sepet + çok adımlı ödeme yapısı da çalışır.
import type { Product } from '~/types'

const props = defineProps<{ flight: Product | null; passengers: number; coupon?: string }>()
const emit = defineEmits<{ close: [] }>()
const cart = useCartStore()
const auth = useAuthStore()
const ui = useUiStore()
const toast = useToast()
const open = computed(() => !!props.flight)
useScrollLock(open)
const chosen = ref('')
const busy = ref(false)
watch(() => props.flight?.id, () => { chosen.value = props.flight?.variants[0]?.id ?? '' }, { immediate: true })
const base = computed(() => props.flight?.variants[0]?.price ?? 0)
const isBag = (f: string): boolean => /kg|bagaj/i.test(f)
function onKey(e: KeyboardEvent): void { if (e.key === 'Escape' && open.value && !busy.value) emit('close') }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

async function proceed(): Promise<void> {
  const f = props.flight
  const v = f?.variants.find((x) => x.id === chosen.value)
  if (!f || !v) return
  busy.value = true
  try {
    // Turna'daki gibi yeni seçim öncekinin yerine geçer: sepetteki uçuşlar çıkarılır, sonra seçilen paket eklenir
    for (const old of cart.items.filter((i) => i.type === 'flight')) await cart.remove(old.id)
    await cart.add(f, v, Math.max(1, props.passengers))
    // Sonuç sayfasında işaretlenen kupon; koşulu sağlanmıyorsa nedeni gösterilir
    const couponError = props.coupon ? await cart.applyCoupon(props.coupon) : ''
    if (couponError) toast.info(couponError)
    await new Promise((r) => setTimeout(r, 600))
    emit('close')
    if (auth.isLoggedIn) await navigateTo('/odeme')
    else ui.openLogin('/odeme', 'login')
  } catch (err) {
    toast.error(err instanceof Error ? err.message : 'Paket eklenemedi.')
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="flight" class="pk" @click.self="!busy && emit('close')">
        <section class="pk__box" role="dialog" aria-modal="true" aria-label="Gidiş paketini seçin">
          <header class="pk__head">
            <h2>Gidiş paketini seçin</h2>
            <button type="button" class="pk__x" aria-label="Kapat" :disabled="busy" @click="emit('close')"><BaseIcon name="close" :size="24" /></button>
          </header>
          <div class="pk__body">
            <div class="pk__grid" role="radiogroup" aria-label="Paketler">
              <label v-for="(v, i) in flight.variants" :key="v.id" class="pk__card" :class="{ on: chosen === v.id }">
                <span v-if="i === 1" class="pk__rec">Önerilen</span>
                <span class="pk__name"><strong>{{ v.name }}</strong><input v-model="chosen" type="radio" name="pk" :value="v.id"><span class="pk__radio" /></span>
                <span class="pk__sec">
                  <b>Bagaj</b>
                  <span v-for="f in v.features.filter(isBag)" :key="f" class="pk__f"><BaseIcon name="order" :size="16" />{{ f }}</span>
                </span>
                <span v-if="v.features.some((f) => !isBag(f))" class="pk__sec">
                  <b>Diğer</b>
                  <span v-for="f in v.features.filter((x) => !isBag(x))" :key="f" class="pk__f" :class="{ good: /ücretsiz|iade/i.test(f) }"><BaseIcon name="checkCircle" :size="16" />{{ f }}</span>
                </span>
                <span class="pk__price">+{{ formatPrice(v.price - base) }}</span>
              </label>
            </div>
            <div class="pk__foot">
              <span class="pk__note">{{ passengers }} yolcu · fiyat farkı kişi başınadır</span>
              <button type="button" class="pk__go" :disabled="busy" @click="proceed">{{ busy ? 'Lütfen bekleyin…' : 'Seç ve İlerle' }}<BaseIcon name="arrowRight" :size="18" /></button>
            </div>
          </div>
          <Transition name="fade">
            <div v-if="busy" class="pk__busy" role="status"><span class="pk__busyico"><BaseIcon name="chevronDoubleRight" :size="26" /></span>İşleminiz gerçekleştiriliyor, <b>Lütfen bekleyin…</b></div>
          </Transition>
        </section>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* turna.com: 908px kutu, #f5f5f9 iç zemin, 16px köşe; paket kartları beyaz, seçili olan 1.5px lacivert çerçeveli */
.pk { position: fixed; inset: 0; z-index: 100; background: rgba(0, 0, 0, 0.5); display: grid; place-items: center; padding: 16px; }
.pk__box { position: relative; width: 100%; max-width: 908px; max-height: calc(100vh - 32px); overflow: auto; background: var(--c-bg-soft); border-radius: 16px; box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15); }
.pk__head { position: relative; display: grid; place-items: center; padding: 20px 16px 0; height: 48px; box-sizing: content-box; }
.pk__head h2 { font-size: 18px; line-height: 28px; font-weight: 600; color: var(--c-text); }
.pk__x { position: absolute; right: 16px; top: 22px; border: 0; background: none; padding: 0; display: grid; color: var(--c-text); }
.pk__body { padding: 0 16px 24px; display: flex; flex-direction: column; gap: 24px; }
.pk__grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; padding-top: 4px; }
.pk__card { position: relative; display: flex; flex-direction: column; gap: 16px; min-height: 300px; padding: 16px; background: #fff; border: 1.5px solid transparent; border-radius: 10px; cursor: pointer; }
.pk__card.on { border-color: var(--c-primary); }
.pk__rec { position: absolute; top: -14px; left: 16px; height: 24px; padding: 0 10px; border-radius: 6px; background: var(--c-purple); color: #fff; font-size: 12px; font-weight: 500; line-height: 24px; }
.pk__name { display: flex; justify-content: space-between; align-items: center; padding-bottom: 12px; border-bottom: 1px solid var(--c-border); }
.pk__name strong { font-size: 16px; font-weight: 600; color: var(--c-text); }
.pk__name input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.pk__radio { width: 20px; height: 20px; border-radius: 50%; border: 1.5px solid var(--c-border-strong); }
.pk__card.on .pk__radio { border-color: var(--c-primary); background: var(--c-primary); box-shadow: inset 0 0 0 4px #fff; }
.pk__name input:focus-visible + .pk__radio { outline: 2px solid var(--c-primary); outline-offset: 2px; }
.pk__sec { display: flex; flex-direction: column; gap: 8px; }
.pk__sec b { font-size: 14px; font-weight: 500; color: var(--c-text); }
.pk__f { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--c-text); }
.pk__f .icon { color: var(--c-text-soft); }
.pk__f.good { color: #2f8f8c; }
.pk__f.good .icon { color: #2f8f8c; }
.pk__price { margin-top: auto; font-size: 18px; font-weight: 600; color: var(--c-text); }
.pk__foot { display: flex; justify-content: space-between; align-items: center; gap: 16px; }
.pk__note { font-size: 13px; color: var(--c-text-soft); }
.pk__go { display: inline-flex; align-items: center; gap: 8px; height: 44px; padding: 0 20px; border: 0; border-radius: 10px; background: var(--c-primary); color: #fff; font-size: 16px; font-weight: 500; }
.pk__go:disabled { opacity: 0.6; }
.pk__busy { position: absolute; left: 50%; top: 45%; transform: translate(-50%, -50%); display: flex; align-items: center; gap: 14px; padding: 10px 24px 10px 10px; background: #fff; border-radius: 999px; box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2); font-size: 15px; color: var(--c-text); white-space: nowrap; }
.pk__busyico { width: 40px; height: 40px; border-radius: 50%; background: var(--c-primary); color: #fff; display: grid; place-items: center; }
.pk__busy b { font-weight: 500; }
@media (max-width: 767px) { .pk { place-items: end center; padding: 0; } .pk__box { border-radius: 16px 16px 0 0; } .pk__grid { grid-template-columns: 1fr; } .pk__card { min-height: 0; } }
</style>
