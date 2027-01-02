import { pluralize } from '@front-cmdt/utils/pluralize'

import type { VacuumSession } from '@sportbot/api/entities/vacuum'
import { SET_FORMS } from '@/shared/lib/plural-forms'

/** «Уровень 2 · 4 из 4 подходов», а если что-то недодержано — «3 из 4 по цели» */
export const sessionSummary = ({ level, holds, targetHolds, targetSeconds }: VacuumSession) => {
  const short = holds.some(seconds => seconds < targetSeconds)
  const done = short ? holds.filter(seconds => seconds >= targetSeconds).length : holds.length
  const tail = short ? 'по цели' : pluralize(targetHolds, SET_FORMS)
  return `Уровень ${level} · ${done} из ${targetHolds} ${tail}`
}
