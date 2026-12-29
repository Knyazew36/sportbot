import type { FastingStreakMode } from '../../../generated/model'

/** Как считается серия: DAILY — каждый день подряд, WEEKLY — недели, где набрано нужное число дней */
export type { FastingStreakMode }

export type FastingSettings = {
  enabled: boolean
  /** Когда закрывается окно еды и начинается голод, "HH:mm" */
  fastStart: string
  /** Длина голода, мин */
  fastMinutes: number
  /** За сколько минут до конца окна еды напомнить; 0 — не напоминать */
  remindBefore: number
  /** Написать, когда начался период без еды */
  remindStart: boolean
  /** Сообщить, когда цель достигнута */
  remindGoal: boolean
  streakMode: FastingStreakMode
  /** Сколько дней в неделю нужно для недельной серии */
  weeklyGoal: number
  /** Когда прочитано предупреждение о противопоказаниях; null — ещё не показывали */
  disclaimerAcceptedAt: string | null
}

export type Fast = {
  /** uuid с клиента, как у остальных записей офлайн-синка */
  id: string
  startedAt: string
  /** null — отрезок ещё идёт */
  endedAt: string | null
  /** Длина отрезка на момент старта: смена режима старые записи не пересчитывает */
  targetMinutes: number
  /** «Не считать»: отрезок остаётся в истории, но в серию не идёт */
  skipped: boolean
}

export type Fasting = {
  settings: FastingSettings
  /** От новых к старым */
  fasts: Fast[]
}
