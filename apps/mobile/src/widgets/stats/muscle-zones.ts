import type { BodyLevel } from '@sportbot/api/lib/muscle-body'
import { volumeZone } from '@sportbot/api/lib/strength'

// Порт widgets/stats/muscle-zones.ts: зона нагрузки мышцы — словом, ступенью заливки и выводом по балансу

export type MuscleZone = 'forgotten' | 'low' | 'ok' | 'high'

type Load = { name: string; sets: number; forgotten?: boolean }

export const zoneOf = (item: Load): MuscleZone => (item.forgotten || !item.sets ? 'forgotten' : volumeZone(item.sets))

/** Зона словом в строке мышцы: положение конца полосы относительно ориентира читается не сразу */
export const ZONE_LABEL: Record<MuscleZone, string> = { forgotten: 'забыто', low: 'мало', ok: 'норма', high: 'много' }

/** Ступень заливки на карте тела; забытая мышца остаётся цвета тела */
export const ZONE_HEAT: Record<MuscleZone, BodyLevel> = { forgotten: 0, low: 1, ok: 2, high: 3 }

const names = (items: Load[], zone: MuscleZone) =>
  items
    .filter(i => zoneOf(i) === zone)
    .map(i => i.name.toLowerCase())
    .join(', ')

/** Какие мышцы отстают и забыты — подпись карты тела для экранного диктора */
export const zonesText = (items: Load[]) =>
  (['low', 'forgotten'] as const)
    .map(zone => {
      const list = names(items, zone)
      return list ? `${ZONE_LABEL[zone]}: ${list}` : null
    })
    .filter(Boolean)
    .join('; ')

/** Вывод по балансу словами: что отстаёт и что забыто. Пусто — тренировок в периоде не было */
export const balanceText = (items: Load[]) => {
  if (!items.some(i => i.sets > 0)) return null
  const low = names(items, 'low')
  const forgotten = names(items, 'forgotten')
  const high = names(items, 'high')
  const parts = [
    low && `Ниже ориентира: ${low}.`,
    forgotten && `Без нагрузки: ${forgotten}.`,
    high && `Выше ориентира: ${high}.`,
  ].filter(Boolean)
  return parts.length ? parts.join(' ') : 'Все мышцы в пределах ориентира.'
}
