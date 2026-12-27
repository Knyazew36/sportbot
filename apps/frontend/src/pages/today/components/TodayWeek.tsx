import type { DayToday } from '@sportbot/api/entities/day'
import { usePrefetchStatsDays } from '@sportbot/api/entities/stats'
import { formatDate } from '@/shared/lib/format'
import { weekdayShort } from '@/shared/lib/weekdays'
import { CaptionLink } from '@/shared/ui/kit/CaptionLink'
import { type WeekDot, WeekDots } from '@/shared/ui/kit/WeekDots'
import { ATTENDANCE_LINK } from '@/widgets/stats/links'
import { DAY_MARK, MARK_LABEL } from '@/widgets/stats/marks'

import { weekProgress } from '../model/day-summary'
import { useDaySheet } from '../model/use-day-sheet'
import { StreakDaySheet } from './StreakDaySheet'

const DOT_MARK: Record<DayToday['week'][number]['mark'], WeekDot['mark']> = {
  DONE: 'done',
  MISSED: 'missed',
  PAUSED: 'paused',
  PLAN: 'plan',
  REST: 'rest',
}

// Неделя кружками и строка-сводка со входом в посещения; сделанный день открывает шторку с тренировками
export const TodayWeek = ({ week }: { week: DayToday['week'] }) => {
  const sheet = useDaySheet()
  const { done, planned } = weekProgress(week)
  usePrefetchStatsDays(week.filter(c => c.mark === 'DONE').map(c => c.date))

  const days = week.map(c => ({
    key: c.date,
    label: weekdayShort(c.weekday),
    number: formatDate(c.date, 'd'),
    mark: DOT_MARK[c.mark],
    isToday: c.isToday,
    ariaLabel: `${formatDate(c.date, 'd MMMM')}: ${MARK_LABEL[DAY_MARK[c.mark]].toLowerCase()}`,
    onClick: c.mark === 'DONE' ? () => sheet.openDay(c.date) : undefined,
  }))

  return (
    <div className='flex flex-col gap-2'>
      <WeekDots
        days={days}
        className='px-5'
      />
      <CaptionLink to={ATTENDANCE_LINK}>
        {planned ? `На неделе ${done} из ${planned}` : 'Неделя без плана'}
      </CaptionLink>
      <StreakDaySheet
        open={sheet.open}
        onOpenChange={sheet.setOpen}
        date={sheet.date}
      />
    </div>
  )
}
