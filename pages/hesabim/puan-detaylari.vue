<script setup lang="ts">
// SAYFA: Puan Detayı sekmesi (CSR). Bakiye profildeki puandır; hareketler bu tarayıcıda
// tutulan örnek kayıtlardır ve toplamları her zaman bakiyeyi verir (stores/demoAccount.ts).
useSeoMeta({ title: 'Puan Detayı', robots: 'noindex' })
const auth = useAuthStore()
const store = useDemoAccountStore()
onMounted(() => store.load())
const sumOf = (sign: 1 | -1): number => store.moves.filter((m) => m.amount * sign > 0).reduce((sum, m) => sum + Math.abs(m.amount), 0)
const number = (n: number): string => n.toLocaleString('tr-TR')
const points = computed(() => (auth.profile?.points ?? 0).toLocaleString('tr-TR'))
</script>

<template>
  <div class="acc">
    <AccountTabs />
    <section class="acc__card pd">
      <img src="/images/turna/icons/turna-puan.svg" alt="" width="64" height="64">
      <div class="pd__sum">
        <h2>Kullanılabilir Puanım</h2>
        <strong>{{ points }} puan</strong>
      </div>
      <BaseButton to="/kredi-karti-puanlari">Kart puanı aktar</BaseButton>
    </section>
    <section class="acc__card">
      <h2>Puan Hareketlerim</h2>
      <EmptyState v-if="!store.moves.length" icon="coins" title="Henüz puan hareketiniz yok" text="Kart puanı aktardığınızda hareketler burada listelenir." />
      <template v-else>
        <p class="pd__total">Kazanılan <b class="pd__plus">+{{ number(sumOf(1)) }}</b> · Kullanılan <b>−{{ number(sumOf(-1)) }}</b></p>
        <table class="pd__table">
          <thead><tr><th scope="col">Tarih</th><th scope="col">Açıklama</th><th scope="col">Puan</th></tr></thead>
          <tbody>
            <tr v-for="m in store.moves" :key="m.id">
              <td>{{ formatDate(m.date.slice(0, 10)) }}</td>
              <td>{{ m.text }}</td>
              <td :class="{ pd__plus: m.amount > 0 }">{{ m.amount > 0 ? '+' : '−' }}{{ number(Math.abs(m.amount)) }}</td>
            </tr>
          </tbody>
        </table>
      </template>
    </section>
  </div>
</template>

<style scoped>
.pd { display: flex; align-items: center; gap: 16px; }
.pd__sum { flex: 1; min-width: 0; }
.pd__sum strong { display: block; margin-top: 4px; font-size: 24px; line-height: 32px; font-weight: 600; color: var(--c-primary); }
.pd__total { margin-top: 6px; font-size: 14px; color: var(--c-text-soft); }
.pd__plus { color: var(--c-success); }
.pd__table { width: 100%; margin-top: 16px; border-collapse: collapse; font-size: 14px; }
.pd__table th { padding: 10px 8px; background: var(--c-bg-soft); text-align: left; font-size: 13px; font-weight: 500; color: var(--c-text-soft); }
.pd__table td { padding: 14px 8px; border-top: 1px solid var(--c-border); }
.pd__table td:first-child { white-space: nowrap; color: var(--c-text-soft); }
.pd__table th:last-child, .pd__table td:last-child { text-align: right; white-space: nowrap; }
.pd__table td:last-child { font-weight: 600; }
@media (max-width: 575px) { .pd { flex-wrap: wrap; } .pd > .btn { width: 100%; } }
</style>
