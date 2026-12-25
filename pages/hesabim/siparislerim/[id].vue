<script setup lang="ts">
// SAYFA: Seyahat / sipariş ayrıntısı (CSR, dinamik ve iç içe rota). Ürünler, yolcular, fatura adresi, tutarlar ve iptal.
import type { Order } from '~/types'

useSeoMeta({ title: 'Rezervasyon ayrıntısı', robots: 'noindex' })
const route = useRoute()
const account = useAccountStore()
const toast = useToast()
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

const confirming = ref(false)
const cancelling = ref(false)
async function cancel(): Promise<void> {
  if (!order.value) return
  cancelling.value = true
  try {
    await account.cancelOrder(order.value.id)
    order.value = { ...order.value, status: 'cancelled' }
    toast.info('Rezervasyon iptal edildi (demo, iade yapılmaz).')
  } catch (err) {
    toast.error(authErrorMessageOf(err))
  } finally {
    cancelling.value = false
    confirming.value = false
  }
}
const extrasText = computed(() => {
  const e = order.value?.extras
  if (!e) return []
  return [
    e.delivery === 'email-sms' ? 'E-posta ve SMS ile bilet' : 'E-posta ile bilet',
    ...(e.ticketProtection ? ['Bilet koruma'] : []),
    ...(e.flexibleChange ? ['Esnek değişiklik'] : [])
  ]
})
</script>

<template>
  <div>
    <NuxtLink to="/hesabim/siparislerim" class="od-back"><BaseIcon name="arrowLeft" :size="18" />Seyahatlerim</NuxtLink>
    <BaseSkeleton v-if="loading" height="420px" />
    <ErrorState v-else-if="failure" :message="failure" @retry="load" />
    <EmptyState v-else-if="!order" icon="order" title="Rezervasyon bulunamadı" text="Bu rezervasyon size ait değil ya da silinmiş olabilir." action-label="Seyahatlerim" action-to="/hesabim/siparislerim" />
    <div v-else class="od">
      <header class="acc__head acc__head--row">
        <div>
          <h1>PNR {{ order.pnr }}</h1>
          <p class="muted">{{ formatDateTime(order.createdAt) }} tarihinde oluşturuldu</p>
        </div>
        <BaseBadge :tone="order.status === 'confirmed' ? 'success' : 'danger'">{{ orderStatusLabel(order.status) }}</BaseBadge>
      </header>

      <section class="od__card">
        <h2>Ürünler</h2>
        <CartLine v-for="i in order.items" :key="i.id" :item="i" readonly />
      </section>

      <div class="od__two">
        <section class="od__card">
          <h2>Yolcular</h2>
          <ul class="od__list">
            <li v-for="(p, i) in order.passengers" :key="i"><BaseIcon name="account" :size="18" />{{ p.firstName }} {{ p.lastName }}</li>
          </ul>
          <h2>İletişim</h2>
          <p>{{ order.contact.email }}<br>{{ order.contact.phone }}</p>
        </section>
        <section class="od__card">
          <h2>Fatura adresi</h2>
          <p>
            {{ order.billingAddress.fullName }}<br>
            {{ order.billingAddress.line }}, {{ order.billingAddress.district }} / {{ order.billingAddress.city }}
            <template v-if="order.billingAddress.invoiceType === 'kurumsal'"><br>{{ order.billingAddress.companyName }}</template>
          </p>
          <h2>Ek hizmetler</h2>
          <ul class="od__list"><li v-for="t in extrasText" :key="t"><BaseIcon name="check" :size="18" />{{ t }}</li></ul>
        </section>
      </div>

      <section class="od__card od__sum">
        <OrderTotals :order="order" />
      </section>

      <div v-if="order.status === 'confirmed'" class="od__cancel">
        <template v-if="!confirming">
          <BaseButton variant="outline" icon="close" @click="confirming = true">Rezervasyonu iptal et</BaseButton>
        </template>
        <div v-else class="od__confirm" role="alertdialog" aria-label="İptal onayı">
          <p>Bu rezervasyonu iptal etmek istediğinize emin misiniz? Demo olduğu için iade yapılmaz.</p>
          <div>
            <BaseButton variant="danger" :loading="cancelling" @click="cancel">Evet, iptal et</BaseButton>
            <BaseButton variant="ghost" @click="confirming = false">Vazgeç</BaseButton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.od-back { display: inline-flex; align-items: center; gap: 6px; margin-bottom: 14px; color: var(--c-primary); font-weight: 600; text-decoration: none; }
.od { display: grid; gap: 16px; }
.od .acc__head { margin-bottom: 0; }
.od__card { background: #fff; border: 1px solid var(--c-border); border-radius: var(--radius); padding: 16px; }
.od__card h2 { font-size: 16px; margin: 0 0 10px; }
.od__card h2:not(:first-child) { margin-top: 16px; }
.od__card p { margin: 0; line-height: 1.6; }
.od__two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.od__list { list-style: none; padding: 0; margin: 0; display: grid; gap: 6px; }
.od__list li { display: flex; align-items: center; gap: 8px; }
.od__sum { max-width: 420px; margin-left: auto; width: 100%; }
.od__confirm { border: 1px solid var(--c-danger); background: #fff5f5; border-radius: var(--radius); padding: 14px 16px; }
.od__confirm p { margin: 0 0 10px; }
.od__confirm div { display: flex; gap: 10px; flex-wrap: wrap; }
@media (max-width: 767px) { .od__two { grid-template-columns: 1fr; } }
</style>
