<script setup lang="ts">
// SAYFA: Sipariş onayı (CSR, dinamik rota, auth middleware). PNR, ürünler, yolcular ve tutarlar.
import type { Order } from '~/types'

definePageMeta({ middleware: 'auth' })
useSeoMeta({ title: 'Rezervasyonunuz oluşturuldu', robots: 'noindex' })
const route = useRoute()
const account = useAccountStore()
const order = ref<Order | null>(null)
const loading = ref(true)
const failure = ref('')
async function load(): Promise<void> {
  loading.value = true
  failure.value = ''
  try {
    order.value = await account.getOrder(String(route.params.id))
  } catch (err) {
    failure.value = authErrorMessageOf(err)
  } finally {
    loading.value = false
  }
}
onMounted(load)
</script>

<template>
  <div class="container section">
    <BaseSkeleton v-if="loading" height="420px" />
    <ErrorState v-else-if="failure" :message="failure" @retry="load" />
    <EmptyState v-else-if="!order" icon="order" title="Rezervasyon bulunamadı" text="Bu rezervasyon size ait değil ya da silinmiş olabilir." action-label="Seyahatlerim" action-to="/hesabim/siparislerim" />
    <div v-else class="ok">
      <header class="ok__head">
        <span class="ok__icon"><BaseIcon name="checkCircle" :size="44" /></span>
        <h1>Rezervasyonunuz oluşturuldu</h1>
        <p>Belgeler {{ order.contact.email }} adresine gönderilmiş gibi kabul edilir (demo).</p>
        <div class="ok__pnr"><span>Rezervasyon kodu (PNR)</span><strong>{{ order.pnr }}</strong></div>
      </header>
      <section class="ok__card">
        <h2>Ürünler</h2>
        <CartLine v-for="i in order.items" :key="i.id" :item="i" readonly />
      </section>
      <section class="ok__card ok__two">
        <div>
          <h2>Yolcular</h2>
          <ul><li v-for="(p, i) in order.passengers" :key="i">{{ p.firstName }} {{ p.lastName }}</li></ul>
        </div>
        <div>
          <OrderTotals :order="order" />
        </div>
      </section>
      <div class="ok__btns">
        <BaseButton :to="`/hesabim/siparislerim/${order.id}`" variant="outline">Rezervasyon ayrıntısı</BaseButton>
        <BaseButton to="/">Alışverişe devam et</BaseButton>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ok { max-width: 860px; margin: 0 auto; display: flex; flex-direction: column; gap: 18px; }
.ok__head { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 28px; background: var(--c-success-light); border-radius: var(--radius-lg); }
.ok__icon { color: var(--c-success); }
.ok__head h1 { font-size: 28px; }
.ok__head p { color: var(--c-text-soft); }
.ok__pnr { display: flex; flex-direction: column; background: #fff; padding: 10px 28px; border-radius: var(--radius); border: 2px dashed var(--c-success); }
.ok__pnr span { font-size: 12px; color: var(--c-text-muted); }
.ok__pnr strong { font-size: 28px; letter-spacing: 4px; color: var(--c-primary); }
.ok__card { background: #fff; border: 1px solid var(--c-border); border-radius: var(--radius); padding: 22px; }
.ok__card h2 { font-size: 18px; margin-bottom: 6px; }
.ok__two { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
.ok__two ul { display: flex; flex-direction: column; gap: 4px; }
.ok__btns { display: flex; justify-content: center; gap: 10px; flex-wrap: wrap; }
@media (max-width: 767px) { .ok__two { grid-template-columns: 1fr; } }
</style>
