import type { DayToday } from '@sportbot/api/entities/day'
import { ROUTES } from '@/shared/config/paths'

// Мышцы приходят строкой через « · » — в интерфейсе перечисляем запятыми
const splitMuscles = (muscles: string) => muscles.split(' · ').filter(Boolean)

export const muscleList = (muscles: string) => splitMuscles(muscles).join(', ')

/** Три мышцы, на которые в тренировке приходится больше всего упражнений */
export const mainMuscles = (exercises: NonNullable<DayToday['complex']>['exercises']) => {
  const counts = new Map<string, number>()
  exercises.forEach(e => splitMuscles(e.muscles).forEach(m => counts.set(m, (counts.get(m) ?? 0) + 1)))
  return [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name]) => name)
    .join(', ')
}

/** Сколько тренировок недели сделано из намеченных; паузы и отдых в план не входят */
export const weekProgress = (week: DayToday['week']) => ({
  done: week.filter(c => c.mark === 'DONE').length,
  planned: week.filter(c => c.mark === 'DONE' || c.mark === 'MISSED' || c.mark === 'PLAN').length,
})

// Длинное название крупным кеглем занимает всю карточку и вытесняет клавишу за экран
export const complexTitleSize = (name: string) => (name.length > 28 ? 'xl' : '2xl')

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** Куда ведёт «тренироваться» в этом состоянии дня; null — сегодня начинать нечего */
export const dayCta = (day: DayToday): { to: string } | null => {
  if ((day.state === 'TRAINING' || day.state === 'REST') && day.complex)
    return { to: `${ROUTES.WORKOUT}?complexId=${day.complex.id}` }
  if (day.state === 'IN_PROGRESS') return { to: ROUTES.WORKOUT }
  // Пропуск ещё можно закрыть: тренировка сегодня сама снимет отметку (business-tz, 7.2)
  if (day.state === 'MISSED' && day.next) return { to: `${ROUTES.WORKOUT}?complexId=${day.next.complexId}` }
  return null
}

export const todayHeading = (day: DayToday, finishQueued: boolean) => {
  switch (day.state) {
    case 'TRAINING':
      return 'Сегодня тренировка'
    case 'IN_PROGRESS':
      return finishQueued ? 'Тренировка завершена' : 'Тренировка идёт'
    case 'DONE':
      return 'Сегодня засчитано'
    case 'REST':
      return 'Сегодня отдых'
    case 'MISSED':
      return 'Сегодня пропуск'
    case 'PAUSE':
      return day.pause?.expired ? 'Пауза закончилась' : 'Тренировки на паузе'
    default:
      return 'Сегодня'
  }
}
