// Saat yardımcıları: "HH:MM" ile gün içindeki dakika arasında çeviri ve adresteki saat aralığı ("06:00-18:00").
export const DAY_MINUTES = 1440

export interface ClockRange { from: number; to: number }

export function clockToMinutes(clock: string): number {
  return Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3, 5))
}
export function minutesToClock(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}
/** Geçersiz ya da boş metin tüm günü verir */
export function parseClockRange(text: string): ClockRange {
  const m = text.match(/^(\d{2}:\d{2})-(\d{2}:\d{2})$/)
  const from = m?.[1] ? clockToMinutes(m[1]) : 0
  const to = m?.[2] ? clockToMinutes(m[2]) : DAY_MINUTES
  return from < to && to <= DAY_MINUTES ? { from, to } : { from: 0, to: DAY_MINUTES }
}
export function isFullDay(range: ClockRange): boolean {
  return range.from === 0 && range.to === DAY_MINUTES
}
/** Tüm gün boş metin olur, böylece adresten silinir */
export function formatClockRange(range: ClockRange): string {
  return isFullDay(range) ? '' : `${minutesToClock(range.from)}-${minutesToClock(range.to)}`
}
