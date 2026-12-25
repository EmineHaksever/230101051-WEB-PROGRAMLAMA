<script setup lang="ts">
// SAYFA: Seyahatlerim / sipariş listesi (CSR). Durum sekmeleri: tümü, aktif, iptal edilen.
import type { Order } from '~/types'

useSeoMeta({ title: 'Seyahatlerim', robots: 'noindex' })
const account = useAccountStore()
const failure = ref('')
const loaded = ref(false)
async function load(): Promise<void> {
  failure.value = ''
  try {
    await account.loadOrders()
  } catch (err) {
    failure.value = authErrorMessageOf(err)
  } finally {
    loaded.value = true
  }
}
onMounted(load)
type Tab = 'all' | 'confirmed' | 'cancelled'
const tab = ref<Tab>('all')
const tabs: Array<{ id: Tab; label: string }> = [{ id: 'all', label: 'Tümü' }, { id: 'confirmed', label: 'Aktif' }, { id: 'cancelled', label: 'İptal edilen' }]
const visible = computed<Order[]>(() => (tab.value === 'all' ? account.orders : account.orders.filter((o) => o.status === tab.value)))
function itemCount(o: Order): number {
  return o.items.reduce((sum, i) => sum + i.quantity, 0)
}
</script>

<template>
  <div>
    <header class="acc__head">
      <div class="ol-top">
        <h1>Seyahatlerim</h1>
        <NuxtLink to="/hesabim/yorumlarim">Yorumlarım</NuxtLink>
      </div>
      <div class="acc__tabs" role="tablist">
      <button v-for="t in tabs" :key="t.id" type="button" role="tab" :aria-selected="tab === t.id" :class="{ on: tab === t.id }" @click="tab = t.id">{{ t.label }}</button>
      </div>
    </header>
    <div class="acc__card">
    <div v-if="!loaded" class="acc__list"><BaseSkeleton v-for="i in 3" :key="i" height="96px" /></div>
    <ErrorState v-else-if="failure" :message="failure" @retry="load" />
    <EmptyState v-else-if="!visible.length" icon="order" title="Burada rezervasyon yok" text="Yeni bir seyahat planlamak için aramaya başlayın." action-label="Seyahat ara" action-to="/" />
    <ul v-else class="acc__list ol">
      <li v-for="o in visible" :key="o.id">
        <NuxtLink :to="`/hesabim/siparislerim/${o.id}`" class="ol__row">
          <BaseImage :photo="o.items[0]?.photo" :alt="o.items[0]?.title ?? ''" :width="160" ratio="1 / 1" class="ol__img" />
          <div class="ol__info">
            <strong>{{ o.items[0]?.title }}<template v-if="o.items.length > 1"> ve {{ o.items.length - 1 }} ürün daha</template></strong>
            <span class="muted">PNR {{ o.pnr }} · {{ formatDateTime(o.createdAt) }} · {{ itemCount(o) }} kişi/adet</span>
          </div>
          <BaseBadge :tone="o.status === 'confirmed' ? 'success' : 'danger'">{{ orderStatusLabel(o.status) }}</BaseBadge>
          <BasePrice :value="o.total" />
          <BaseIcon name="chevronRight" :size="20" class="muted" />
        </NuxtLink>
      </li>
    </ul>
    </div>
  </div>
</template>

<style scoped>
.ol-top { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.ol-top a { font-size: 14px; font-weight: 500; color: var(--c-primary); }
.ol { list-style: none; padding: 0; margin: 0; }
.ol__row { display: grid; grid-template-columns: 64px 1fr auto auto auto; align-items: center; gap: 14px; padding: 12px; border: 1px solid var(--c-border); border-radius: var(--radius); color: inherit; text-decoration: none; }
.ol__row:hover { border-color: var(--c-primary); }
.ol__img { width: 64px; border-radius: 8px; overflow: hidden; }
.ol__info { display: grid; gap: 4px; min-width: 0; }
.ol__info span { font-size: 13px; }
@media (max-width: 575px) { .ol__row { grid-template-columns: 52px 1fr auto; } .ol__row > :nth-child(3), .ol__row > :last-child { display: none; } .ol__img { width: 52px; } }
</style>
