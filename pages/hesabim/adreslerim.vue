<script setup lang="ts">
// SAYFA: Fatura Bilgilerim (CSR; adres /hesabim/adreslerim olarak kaldı). Adres ekleme/düzenleme AddressModal penceresinde; silme ve varsayılan yapma burada.
import type { Address } from '~/types'

useSeoMeta({ title: 'Fatura Bilgilerim', robots: 'noindex' })
const account = useAccountStore()
const ui = useUiStore()
const toast = useToast()
const failure = ref('')
const loaded = ref(false)
async function load(): Promise<void> {
  failure.value = ''
  try {
    await account.loadAddresses()
  } catch (err) {
    failure.value = authErrorMessageOf(err)
  } finally {
    loaded.value = true
  }
}
onMounted(load)

async function remove(a: Address): Promise<void> {
  try {
    await account.deleteAddress(a.id)
    toast.info(`"${a.title}" adresi silindi.`)
  } catch (err) {
    toast.error(authErrorMessageOf(err))
  }
}
async function makeDefault(a: Address): Promise<void> {
  const { id, userId, ...input } = a
  void userId
  try {
    await account.saveAddress({ ...input, isDefault: true }, id)
    toast.success(`"${a.title}" varsayılan fatura adresi yapıldı.`)
  } catch (err) {
    toast.error(authErrorMessageOf(err))
  }
}
</script>

<template>
  <div>
    <header class="acc__head acc__head--row">
      <div>
        <h1>Fatura Bilgilerim</h1>
        <p class="muted">Fatura adresleriniz ödeme adımında seçilebilir.</p>
      </div>
      <BaseButton icon="plus" @click="ui.openAddressModal()">Yeni adres</BaseButton>
    </header>
    <div class="acc__card">
    <div v-if="!loaded" class="addr-grid"><BaseSkeleton v-for="i in 2" :key="i" height="150px" /></div>
    <ErrorState v-else-if="failure" :message="failure" @retry="load" />
    <EmptyState v-else-if="!account.addresses.length" icon="home" title="Kayıtlı adresiniz yok" text="Fatura bilgilerini bir kez kaydedin, her rezervasyonda tekrar yazmayın." action-label="Adres ekle" @action="ui.openAddressModal()" />
    <div v-else class="addr-grid">
      <AddressCard
        v-for="a in account.addresses"
        :key="a.id"
        :address="a"
        @edit="ui.openAddressModal(a.id)"
        @remove="remove(a)"
        @make-default="makeDefault(a)"
      />
    </div>
    </div>
  </div>
</template>

<style scoped>
.addr-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
@media (max-width: 767px) { .addr-grid { grid-template-columns: 1fr; } }
</style>
