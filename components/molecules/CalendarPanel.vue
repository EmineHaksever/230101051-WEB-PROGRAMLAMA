<script setup lang="ts">
// MOLEKÜL: İki aylık tarih seçici (turna.com düzeni). Üstte ay adı ve oklar, Pzt-Paz başlıkları, 55x58'lik günler;
// geçmiş günler gri, bugün lacivert yazı, seçili gün lacivert daire, aralıktaki günler açık zemin,
// resmî tatillerin altında turuncu nokta ve ayın altında tatil açıklaması. Tarihler "YYYY-AA-GG" metnidir.
const props = withDefaults(defineProps<{ modelValue: string; today: string; min?: string; rangeStart?: string; months?: number }>(), {
  min: '', rangeStart: '', months: 2
})
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const pad = (n: number): string => String(n).padStart(2, '0')
const iso = (y: number, m: number, d: number): string => `${y}-${pad(m + 1)}-${pad(d)}`
const startOf = (v: string): { y: number; m: number } => {
  const s = v || props.today
  return { y: Number(s.slice(0, 4)), m: Number(s.slice(5, 7)) - 1 }
}
const view = ref(startOf(props.modelValue || props.min))
watch(() => props.modelValue, (v) => {
  // Seçili gün görünen ayların dışındaysa takvimi oraya kaydır
  const s = startOf(v)
  const diff = (s.y - view.value.y) * 12 + (s.m - view.value.m)
  if (diff < 0 || diff >= props.months) view.value = s
})
const minDate = computed(() => props.min || props.today)
const canPrev = computed(() => {
  const t = startOf(props.today)
  return view.value.y * 12 + view.value.m > t.y * 12 + t.m
})
function shift(n: number): void {
  const total = view.value.y * 12 + view.value.m + n
  view.value = { y: Math.floor(total / 12), m: total % 12 }
}

const monthNames = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']
const shortMonths = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']
const weekDays = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cts', 'Paz']

interface Day { date: string; day: number; holiday: string }
const grids = computed(() =>
  Array.from({ length: props.months }, (_, i) => {
    const total = view.value.y * 12 + view.value.m + i
    const y = Math.floor(total / 12)
    const m = total % 12
    const first = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7
    const count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
    const cells: Array<Day | null> = Array.from({ length: first }, () => null)
    for (let d = 1; d <= count; d++) cells.push({ date: iso(y, m, d), day: d, holiday: holidayName(iso(y, m, d)) })
    const weeks: Array<Array<Day | null>> = []
    for (let k = 0; k < cells.length; k += 7) weeks.push(cells.slice(k, k + 7))
    const last = weeks[weeks.length - 1]
    while (last && last.length < 7) last.push(null)
    const holidays = cells.filter((c): c is Day => !!c && !!c.holiday)
    return { key: `${y}-${m}`, title: `${monthNames[m]} ${y}`, weeks, holidays, shortMonth: shortMonths[m] }
  })
)
function classes(d: Day): Record<string, boolean> {
  const end = props.modelValue
  return {
    past: d.date < minDate.value,
    today: d.date === props.today,
    sel: d.date === end || (!!props.rangeStart && d.date === props.rangeStart),
    range: !!props.rangeStart && !!end && d.date > props.rangeStart && d.date < end
  }
}
function pick(d: Day): void {
  if (d.date < minDate.value) return
  emit('update:modelValue', d.date)
}
</script>

<template>
  <div class="cal" @mousedown.prevent>
    <div class="cal__months">
      <div v-for="(g, gi) in grids" :key="g.key" class="cal__month">
        <div class="cal__head">
          <button v-if="gi === 0" type="button" class="cal__nav cal__nav--l" :disabled="!canPrev" aria-label="Önceki ay" @click="shift(-1)"><BaseIcon name="chevronLeft" :size="24" /></button>
          <strong>{{ g.title }}</strong>
          <button v-if="gi === 0 && grids.length > 1" type="button" class="cal__nav cal__nav--r cal__nav--m" aria-label="Sonraki ay" @click="shift(1)"><BaseIcon name="chevronRight" :size="24" /></button>
          <button v-if="gi === grids.length - 1" type="button" class="cal__nav cal__nav--r" aria-label="Sonraki ay" @click="shift(1)"><BaseIcon name="chevronRight" :size="24" /></button>
        </div>
        <table>
          <thead><tr><th v-for="w in weekDays" :key="w">{{ w }}</th></tr></thead>
          <tbody>
            <tr v-for="(week, wi) in g.weeks" :key="wi">
              <td v-for="(d, di) in week" :key="di">
                <button v-if="d" type="button" :class="classes(d)" :disabled="d.date < minDate" :aria-label="d.date" :aria-pressed="d.date === modelValue" @click="pick(d)">
                  <span class="cal__num">{{ d.day }}</span>
                  <span class="cal__dot" :class="{ on: d.holiday }" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
        <ul v-if="g.holidays.length" class="cal__legend">
          <li v-for="h in g.holidays" :key="h.date">{{ String(h.day).padStart(2, '0') }} {{ g.shortMonth }} {{ h.holiday }}</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* turna.com: 860px panel, 16px iç boşluk, iki ay 8px arayla; ay adı 18px/700, gün başlıkları 14px gri, günler 16px/600 */
.cal { position: absolute; top: calc(100% + 8px); z-index: 30; width: 860px; max-width: calc(100vw - 32px); padding: 16px; background: #fff; border-radius: 10px; box-shadow: 0 16px 50px 2px rgba(20, 20, 20, 0.2); }
.cal__months { display: flex; gap: 8px; }
.cal__month { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 15px; padding: 0 0 0; }
.cal__month + .cal__month { padding-left: 22px; }
.cal__head { position: relative; height: 44px; display: grid; place-items: center; }
.cal__head strong { font-size: 18px; font-weight: 700; color: var(--c-text); }
.cal__nav { position: absolute; top: 10px; width: 24px; height: 24px; padding: 0; border: 0; background: none; color: var(--c-text); display: grid; place-items: center; }
.cal__nav--l { left: 0; }
.cal__nav--r { right: 0; }
.cal__nav:disabled { opacity: 0.3; cursor: default; }
table { width: 100%; border-collapse: collapse; table-layout: fixed; }
th { height: 44px; font-size: 14px; font-weight: 500; color: var(--c-text-soft); border-bottom: 1px solid var(--c-border); }
tbody tr:first-child td { padding-top: 20px; }
td { padding: 0 0 6px; text-align: center; }
td button { width: 100%; height: 52px; padding: 0; border: 0; background: none; display: flex; flex-direction: column; align-items: center; }
.cal__num { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; font-size: 16px; font-weight: 600; color: var(--c-text); transition: background 0.12s; }
td button:hover:not(:disabled) .cal__num { background: #f2f2f9; }
.past .cal__num { color: #a6a8a9; }
td button:disabled { cursor: default; }
.today .cal__num { color: var(--c-primary); }
.range .cal__num { background: #f2f2f9; }
.sel .cal__num, td button.sel:hover .cal__num { background: var(--c-primary); color: #fff; }
.cal__dot { width: 4px; height: 4px; margin-top: 3px; border-radius: 50%; }
.cal__dot.on { background: #f97316; }
.cal__legend { display: flex; flex-direction: column; gap: 2px; align-items: center; font-size: 12px; color: var(--c-text-soft); }
.cal__legend li::before { content: '•'; color: #f97316; margin-right: 6px; }
.cal__nav--m { display: none; }
@media (max-width: 900px) { .cal { width: 430px; } .cal__month + .cal__month { display: none; } .cal__nav--m { display: grid; } }
@media (max-width: 575px) { .cal { left: 0 !important; right: auto; width: calc(100vw - 32px); } td button { height: 44px; } .cal__num { width: 36px; height: 36px; } }
</style>
