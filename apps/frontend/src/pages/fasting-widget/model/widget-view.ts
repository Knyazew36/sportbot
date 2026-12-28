import { type LucideIcon, PlusIcon, TimerIcon, UtensilsIcon } from 'lucide-react'

import { clockOf, protocolLabel } from '@sportbot/api/entities/fasting'

import type { Mock } from './mock-states'

const HOUR_MS = 3_600_000

export type WidgetView = {
  /** fill — фиолетовая заливка (есть нельзя), calm — бумага (окно еды) */
  tone: 'fill' | 'calm'
  icon: LucideIcon
  /** 0..1 */
  ring: number
  label: string
  /** Крупное значение: абсолютное время, оно не устаревает между обновлениями виджета */
  value: string
  note: string
  /** Вторая подпись, только там, где есть место */
  detail: string
  /** Значение в круглом виджете экрана блокировки */
  lock: string
  /** Кнопка в виджете — только пока режим не настроен: расписание идёт само, нажимать нечего */
  action?: string
}

// Целые часы: виджет обновляется раз в 15–30 минут, и минуты на нём расходились бы с таймером в приложении
const wholeHours = (ms: number) => Math.floor(ms / HOUR_MS)

export const widgetView = ({ settings, state }: Mock): WidgetView => {
  const protocol = protocolLabel(settings.fastMinutes)

  if (!settings.enabled)
    return {
      tone: 'fill',
      icon: PlusIcon,
      ring: 16 / 24,
      label: 'Голодание',
      value: protocol,
      note: 'Настроить окно еды',
      detail: 'Расписание, напоминания, серия',
      lock: protocol,
      action: 'Настроить',
    }

  const hours = wholeHours(state.leftMs)
  const left = hours ? `Ещё больше ${hours} ч` : 'Меньше часа'

  if (state.phase === 'fasting') {
    const goal = clockOf(state.goalAt)
    return {
      tone: 'fill',
      icon: TimerIcon,
      ring: state.progress,
      label: 'Не ешь до',
      value: goal,
      note: left,
      detail: `Начало в ${clockOf(state.startedAt)} · ${protocol}`,
      lock: goal,
    }
  }

  const closes = clockOf(state.closesAt)
  return {
    tone: 'calm',
    icon: UtensilsIcon,
    ring: 1 - state.progress,
    label: 'Можно есть до',
    value: closes,
    note: left,
    detail: `Дальше ${protocol.split(':')[0]} ч без еды`,
    lock: closes,
  }
}
