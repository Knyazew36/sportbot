import {
  dayKeyOf,
  type Fasting,
  fastingStreak,
  fastingWeek,
  formatFastDuration,
} from '@sportbot/api/entities/fasting'
import { formatDate } from '@/shared/lib/format'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'
import { type WeekDot, WeekDots } from '@/shared/ui/kit/WeekDots'

// Неделя кружками: какие дни засчитаны. Отрезок не в зачёте — серый крестик, день без записи — просто число
export const FastingWeek = ({ data, now }: { data: Fasting; now: number }) => {
  const today = dayKeyOf(now)
  const streak = fastingStreak(data.settings, data.fasts, today)
  const days: WeekDot[] = fastingWeek(data.fasts, today, data.settings.fastMinutes).map(day => {
    const isToday = day.date === today
    const title = formatDate(day.date, 'EEEE, d MMMM')
    return {
      key: day.date,
      label: formatDate(day.date, 'EEEEEE').replace(/^./, c => c.toUpperCase()),
      number: formatDate(day.date, 'd'),
      mark: day.completed ? 'done' : day.minutes > 0 ? 'missed' : isToday ? 'plan' : 'rest',
      isToday,
      ariaLabel: day.completed
        ? `${title}: цель взята, ${formatFastDuration(day.minutes)}`
        : day.skipped
          ? `${title}: не в зачёте`
          : day.minutes > 0
          ? `${title}: ${formatFastDuration(day.minutes)} из ${formatFastDuration(day.targetMinutes)}`
          : `${title}: записей нет`,
    }
  })

  return (
    <Tile className='mx-3 flex flex-col gap-4'>
      <div className='flex items-baseline justify-between gap-3 px-1'>
        <Title
          as='h2'
          size='md'
        >
          Эта неделя
        </Title>
        <Text
          as='span'
          size='xs'
          className='text-sb-ink/55'
        >
          {streak.mode === 'WEEKLY' ? `${streak.weekDone} из ${streak.weekGoal} дней` : `засчитано: ${streak.weekDone}`}
        </Text>
      </div>
      <WeekDots days={days} />
    </Tile>
  )
}
