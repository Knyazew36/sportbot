import { type LucideIcon, PlusIcon, TimerIcon, UtensilsIcon } from 'lucide-react'

import { clockOf, protocolLabel } from '@sportbot/api/entities/fasting'

import type { Mock } from './mock-states'

const HOUR_MS = 3_600_000

export type WidgetView = {
  /** fill — фиолетовая заливка, done — мятная, calm — бумага */
  tone: 'fill' | 'done' | 'calm'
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
  /** Кнопка в виджете; нет её там, где действие требует подтверждения */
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
      detail: 'Таймер, напоминания, серия',
      lock: protocol,
      action: 'Настроить',
    }

  if (state.phase === 'fasting') {
    const target = Math.round(state.targetMs / HOUR_MS)
    const hours = wholeHours(state.elapsedMs)
    const goal = clockOf(state.goalAt)
    const detail = `Начал в ${clockOf(state.fast.startedAt)} · ${protocol}`

    return state.reached
      ? {
          tone: 'done',
          icon: UtensilsIcon,
          ring: 1,
          label: 'Можно есть с',
          value: goal,
          note: `Цель ${target} ч взята`,
          detail,
          lock: 'Ешь',
          action: 'Закончить',
        }
      : {
          tone: 'fill',
          icon: TimerIcon,
          ring: state.progress,
          label: 'Можно есть в',
          value: goal,
          note: hours ? `Прошло ${hours} из ${target} ч` : `Только начал · ${target} ч`,
          detail,
          lock: goal,
        }
  }

  if (state.phase === 'eating') {
    const hours = wholeHours(state.leftMs)
    const closes = clockOf(state.closesAt)
    return {
      tone: 'calm',
      icon: UtensilsIcon,
      ring: 1 - state.progress,
      label: 'Есть можно до',
      value: closes,
      note: hours ? `Ещё больше ${hours} ч` : 'Меньше часа',
      detail: `Дальше ${protocol.split(':')[0]} ч без еды`,
      lock: closes,
      action: 'Начать раньше',
    }
  }

  const closed = clockOf(state.closedAt)
  return {
    tone: 'calm',
    icon: TimerIcon,
    ring: 0,
    label: 'Окно закрылось в',
    value: closed,
    note: 'Пора начинать',
    detail: `Режим ${protocol}`,
    lock: 'Пора',
    action: 'Начать',
  }
}
