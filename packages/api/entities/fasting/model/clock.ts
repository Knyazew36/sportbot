import { findProtocol, MINUTES_IN_DAY } from './protocols'

const pad = (n: number) => String(n).padStart(2, '0')

/** Остаток по модулю суток: время на круге не бывает отрицательным */
export const wrapDay = (minutes: number): number => ((minutes % MINUTES_IN_DAY) + MINUTES_IN_DAY) % MINUTES_IN_DAY

/** "20:15" → 1215 */
export const toDayMinutes = (time: string): number => {
  const [h = 0, m = 0] = time.split(':').map(Number)
  return h * 60 + m
}

/** 1215 → "20:15" */
export const fromDayMinutes = (minutes: number): string => {
  const m = wrapDay(Math.round(minutes))
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`
}

/** Когда открывается окно еды: начало голода плюс его длина */
export const eatingStart = (fastStart: string, fastMinutes: number): string =>
  fromDayMinutes(toDayMinutes(fastStart) + fastMinutes)

/** «16 ч» или «15 ч 30 мин» */
export const formatFastDuration = (minutes: number): string => {
  const total = Math.max(0, Math.round(minutes))
  const h = Math.floor(total / 60)
  const m = total % 60
  if (!h) return `${m} мин`
  return m ? `${h} ч ${m} мин` : `${h} ч`
}

/** Идущее время «9:12» — часы без ведущего нуля, как на таймере */
export const formatElapsed = (ms: number): string => {
  const total = Math.max(0, Math.floor(ms / 60_000))
  return `${Math.floor(total / 60)}:${pad(total % 60)}`
}

/** Секунды к идущему времени: «:07» */
export const formatElapsedSeconds = (ms: number): string => `:${pad(Math.max(0, Math.floor(ms / 1000)) % 60)}`

/** «16:8» у готового режима, у своего — длина голода */
export const protocolLabel = (fastMinutes: number): string =>
  findProtocol(fastMinutes)?.label ?? formatFastDuration(fastMinutes)

/** Время суток из ISO по часам устройства: «12:20» */
export const clockOf = (iso: string | number | Date): string => {
  const d = new Date(iso)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** Календарный день по часам устройства: 'YYYY-MM-DD' */
export const dayKeyOf = (value: string | number | Date): string => {
  const d = new Date(value)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** ISO → значение для <input type="datetime-local"> */
export const toLocalInput = (value: string | number | Date): string => `${dayKeyOf(value)}T${clockOf(value)}`
