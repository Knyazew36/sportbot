import type { TrendBar } from '@/shared/ui/kit/BarTrend'

// Данные для витрины графиков статистики: рост на 5% между соседними неделями не должен выглядеть как скачок,
// текущая неделя заштрихована, у посещаемости контур — план, заливка — сделано
export const TONNAGE_BARS: TrendBar[] = [11800, 12400, 9600, 12100, 12900, 13100, 4200].map((value, i, all) => ({
  label: `с ${3 + i * 7 > 30 ? 3 + i * 7 - 30 : 3 + i * 7} ${3 + i * 7 > 30 ? 'дек' : 'ноя'}`,
  title: `неделя ${i + 1} · ${value.toLocaleString('ru-RU')} кг`,
  value,
  pending: i === all.length - 1,
}))

export const ATTENDANCE_BARS: TrendBar[] = [
  [3, 3],
  [2, 3],
  [3, 3],
  [1, 3],
  [3, 4],
  [1, 1],
].map(([done, planned], i, all) => ({
  label: `нед ${i + 1}`,
  title: `неделя ${i + 1} · ${done} из ${planned} тренировок`,
  head: `${done} из ${planned}`,
  value: done!,
  cap: planned,
  pending: i === all.length - 1,
}))

export const LEVEL_POINTS = [60, 60, 62.5, 62.5, 65, 62.5, 67.5].map((value, i) => ({ label: `${i * 4 + 1} дек`, value }))

export const SPARKS: { name: string; values: number[] }[] = [
  { name: '+4%', values: [60, 60.5, 61, 62, 62.5] },
  { name: '+50%', values: [60, 70, 78, 84, 90] },
  { name: '−20%', values: [80, 84, 90, 70, 64] },
  { name: 'ровно', values: [50, 50, 50, 50] },
]

export const HEAT = { chest: 3, lats: 2, quads: 2, biceps: 1, triceps: 1, abs: 2, glutes: 1, 'front-delts': 3 } as const
