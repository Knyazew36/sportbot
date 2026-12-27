import { pluralize } from '@front-cmdt/utils/pluralize'

import type { DayToday } from '@sportbot/api/entities/day'
import { formatDate } from '@/shared/lib/format'
import { DAY_FORMS } from '@/shared/lib/plural-forms'
import { StreakPill } from '@/shared/ui/kit/StreakPill'
import { Text, Title } from '@/shared/ui/kit/Typography'
import { ATTENDANCE_LINK } from '@/widgets/stats/links'

import { capitalize, todayHeading } from '../model/day-summary'
import { TodayWeek } from './TodayWeek'

// Верх главной: что за день, серия и ход недели
export const TodayTop = ({ day, finishQueued }: { day: DayToday; finishQueued: boolean }) => (
  <header className='flex flex-col gap-5'>
    <div className='flex items-start justify-between gap-3 px-5'>
      <div className='flex min-w-0 flex-col gap-1'>
        <Text
          size='sm'
          className='text-sb-ink/55'
        >
          {capitalize(formatDate(day.date, 'EEEE, d MMMM'))}
        </Text>
        <Title
          as='h1'
          size='2xl'
          className='text-balance'
        >
          {todayHeading(day, finishQueued)}
        </Title>
      </div>
      {day.streak.current > 0 && (
        <StreakPill
          count={day.streak.current}
          to={ATTENDANCE_LINK}
          ariaLabel={`Серия: ${pluralize(day.streak.current, DAY_FORMS)} подряд`}
        />
      )}
    </div>
    <TodayWeek week={day.week} />
  </header>
)
