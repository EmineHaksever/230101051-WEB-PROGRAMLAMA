<script setup lang="ts">
// SAYFA: Kayıtlı Kartlarım (CSR). Kayıtlar örnektir ve bu tarayıcıda durur. Yönerge gereği kart numarası, tarih ya da
// güvenlik kodu istenmez: eklenen test kartının maskeli numarası rastgele üretilir.
import type { CardBrand } from '~/types'

useSeoMeta({ title: 'Kayıtlı Kartlarım', robots: 'noindex' })
const store = useDemoAccountStore()
const toast = useToast()
onMounted(() => store.load())
const brands = ['Visa', 'Mastercard', 'Troy'].map((b) => ({ value: b, label: b }))
const open = ref(false)
const form = reactive({ name: '', brand: 'Visa' })
const { errors, validate, validateField, clearErrors } = useFormValidation(form, {
  name: [validators.required('Karta bir ad verin.'), validators.maxLength(30), (v) => !/\d{4,}/.test(String(v).replace(/\s/g, '')) || 'Kart numarası yazmayın; yalnızca bir ad verin.']
})
function start(): void {
  Object.assign(form, { name: '', brand: 'Visa' })
  clearErrors()
  open.value = true
}
function add(): void {
  if (!validate()) return
  store.addCard(form.name.trim(), form.brand as CardBrand)
  open.value = false
  toast.success('Test kartı eklendi.')
}
function remove(id: string): void {
  store.removeCard(id)
  toast.info('Kart silindi.')
}
</script>

<template>
  <div class="acc">
    <header class="acc__head acc__head--row">
      <div>
        <h1>Kayıtlı Kartlarım</h1>
        <p class="muted">Test kartları bu tarayıcıda saklanır, ödemede kullanılmaz.</p>
      </div>
      <BaseButton @click="start"><BaseIcon name="plus" :size="20" />Yeni kart ekle</BaseButton>
    </header>
    <section class="acc__card">
      <EmptyState v-if="!store.cards.length" icon="card" title="Kayıtlı kartınız yok" text="Yeni kart ekle düğmesiyle bir test kartı oluşturabilirsiniz." />
      <ul v-else class="kc">
        <li v-for="c in store.cards" :key="c.id">
          <div class="kc__card">
            <span class="kc__top"><b>{{ c.name }}</b><em>{{ c.brand }}</em></span>
            <span class="kc__no" :aria-label="`Son dört hane ${c.last4}`">•••• •••• •••• {{ c.last4 }}</span>
            <span class="kc__exp">Son kullanma {{ c.expiry }}</span>
          </div>
          <div class="kc__act">
            <span v-if="c.isDefault" class="kc__def"><BaseIcon name="checkCircle" :size="18" />Varsayılan</span>
            <button v-else type="button" @click="store.setDefaultCard(c.id)">Varsayılan yap</button>
            <button type="button" class="kc__del" :aria-label="`${c.name} kartını sil`" @click="remove(c.id)"><BaseIcon name="trash" :size="20" />Sil</button>
          </div>
        </li>
      </ul>
    </section>
    <ModalShell :open="open" title="Yeni kart ekle" @close="open = false">
      <form class="kc__form" novalidate @submit.prevent="add">
        <p>Ders projesi olduğu için kart numarası istenmez. Maskeli numara ve tarih rastgele üretilir.</p>
        <div>
          <BaseOutlinedInput v-model="form.name" label="Kart adı" autocomplete="off" :maxlength="30" :invalid="!!errors.name" @blur="validateField('name')" />
          <p v-if="errors.name" class="kc__err" role="alert">{{ errors.name }}</p>
        </div>
        <BaseOutlinedSelect v-model="form.brand" label="Kart türü" :options="brands" />
        <BaseButton type="submit">Test kartı oluştur</BaseButton>
      </form>
    </ModalShell>
  </div>
</template>

<style scoped>
.kc { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
.kc__card { display: flex; flex-direction: column; justify-content: space-between; height: 160px; padding: 18px; border-radius: 12px; background: var(--c-primary); color: #fff; }
.kc li:nth-child(even) .kc__card { background: #4b2fa3; }
.kc__top { display: flex; justify-content: space-between; gap: 12px; }
.kc__top b { font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.kc__top em { font-style: normal; font-weight: 700; }
.kc__no { font-size: 18px; letter-spacing: 1px; white-space: nowrap; }
.kc__exp { font-size: 13px; opacity: 0.85; }
.kc__act { display: flex; justify-content: space-between; align-items: center; min-height: 44px; font-size: 14px; }
.kc__act button { display: inline-flex; align-items: center; gap: 6px; min-height: 40px; padding: 0 4px; border: 0; background: none; color: var(--c-primary); font-weight: 500; }
.kc__act .kc__del { color: var(--c-danger); }
.kc__def { display: inline-flex; align-items: center; gap: 6px; color: var(--c-success); font-weight: 500; }
.kc__form { display: grid; gap: 16px; }
.kc__form > p { font-size: 14px; color: var(--c-text-soft); }
.kc__err { margin-top: 4px; font-size: 12px; color: var(--c-danger); }
</style>
