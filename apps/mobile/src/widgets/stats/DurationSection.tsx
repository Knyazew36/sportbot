import { pluralize } from '@front-cmdt/utils/pluralize'

import { WORKOUT_FORMS } from '@/shared/lib/plural-forms'
import { useTonnageWeeks } from '@/shared/local/entities/stats'
import { BigStat } from '@/shared/ui/kit/BigStat'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Tile } from '@/shared/ui/kit/Tile'

import { type Period, PERIOD_BEFORE_TEXT, PERIOD_TEXT, PERIOD_WEEKS } from './periods'
import { changeText, splitPeriods, sumOf } from './week-points'

const hoursText = (minutes: number) => {
  const hours = Math.floor(minutes / 60)
  return hours ? `${hours} ч ${minutes % 60} мин` : `${minutes} мин`
}

// Сколько длится тренировка — порт widgets/stats/DurationSection.tsx: среднее за период и всё время в зале.
// Берёт тот же запрос, что «Поднято». Засечённых тренировок нет — блока нет. userId — статистика друга
export const DurationSection = ({ period, userId }: { period: Period; userId?: number }) => {
  const weeks = useTonnageWeeks(PERIOD_WEEKS[period] * 2, userId)
  const { cur, prev } = splitPeriods(weeks.data ?? [], PERIOD_WEEKS[period])
  const timed = sumOf(cur, w => w.timed)
  const minutes = sumOf(cur, w => w.minutes)
  const timedBefore = prev ? sumOf(prev, w => w.timed) : 0

  if (!timed) return null

  const average = minutes / timed
  const change = changeText(
    average,
    prev && timedBefore ? sumOf(prev, w => w.minutes) / timedBefore : null,
    PERIOD_BEFORE_TEXT[period],
  )

  return (
    <SoftSection
      title='Время'
      aside={PERIOD_TEXT[period]}
      note='От начала до конца тренировки. Внесённые вручную и закрытые автоматически не считаются — у них время не засечено.'
    >
      <Tile>
        <BigStat
          value={Math.round(average)}
          unit='мин'
          caption={`в среднем на тренировку, всего ${hoursText(minutes)} за ${pluralize(timed, WORKOUT_FORMS)}`}
        >
          {change ? `Тренировка ${change.replace('больше', 'длиннее').replace('меньше', 'короче')}.` : null}
        </BigStat>
      </Tile>
    </SoftSection>
  )
}
