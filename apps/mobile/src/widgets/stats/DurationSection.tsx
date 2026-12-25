import { pluralize } from '@front-cmdt/utils/pluralize'
import { View } from 'react-native'

import { WORKOUT_FORMS } from '@/shared/lib/plural-forms'
import { useTonnageWeeks } from '@/shared/local/entities/stats'
import { Eyebrow, Poster, Text, Unit } from '@/shared/ui/kit/Typography'

import { type Period, PERIOD_BEFORE_TEXT, PERIOD_TEXT, PERIOD_WEEKS } from './periods'
import { StatsSection } from './StatsSection'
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
    <StatsSection
      title='Время'
      aside={PERIOD_TEXT[period]}
      note='От начала до конца тренировки. Внесённые вручную и закрытые автоматически не считаются — у них время не засечено.'
    >
      <View>
        <Poster
          size='3xl'
          numeric
        >
          {String(Math.round(average))}
          <Unit>мин</Unit>
        </Poster>
        <Eyebrow className='mt-3'>
          {`в среднем на тренировку · всего ${hoursText(minutes)} за ${pluralize(timed, WORKOUT_FORMS)}`}
        </Eyebrow>
        {change ? (
          <Text
            size='sm'
            className='mt-2'
          >
            {`Тренировка ${change.replace('больше', 'длиннее').replace('меньше', 'короче')}.`}
          </Text>
        ) : null}
      </View>
    </StatsSection>
  )
}
