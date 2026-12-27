import { pluralize } from '@front-cmdt/utils/pluralize'
import { type StatsDay } from '@sportbot/api/entities/stats'
import { addMonths, format, getDaysInMonth, parseISO } from 'date-fns'
import { type Href, router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { View } from 'react-native'

import { useCallback, useEffect, useState } from 'react'

import { routeHref, ROUTES } from '@/shared/config/routes'
import { capitalize, formatDate } from '@/shared/lib/format'
import { DAY_FORMS, WORKOUT_FORMS } from '@/shared/lib/plural-forms'
import { useCalendar, useStatsDay } from '@/shared/local/entities/stats'
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState'
import { Text, Title } from '@/shared/ui/kit/Typography'

import { DayWorkout } from './DayWorkout'
import { DAY_MARK, MARK_LABEL } from './marks'
import { MonthCalendar } from './MonthCalendar'

const workoutLink = (workoutId: number, month: string) => routeHref(ROUTES.STATS_WORKOUT, { workoutId, month })

// Свой день с тренировками уходит на свой экран: одна — сразу на неё, несколько — на разводящую дня
const dayLink = (workouts: StatsDay['workouts'], date: string | null, month: string): Href | null => {
  if (!date || !workouts.length) return null
  if (workouts.length === 1) return workoutLink(workouts[0]!.id, month)
  return routeHref(ROUTES.STATS_DAY, { date })
}

// Детали дня под календарём: день друга с составом тренировок.
// Свои тренировки открываются отдельным экраном, правка и удаление — там
const DayDetails = ({ day }: { day: StatsDay }) => (
  <View className='gap-3'>
    <View className='flex-row items-baseline justify-between gap-3 px-2'>
      <Title size='lg'>{formatDate(day.date, 'd MMMM')}</Title>
      <Text
        size='xs'
        className='text-sb-ink/55'
      >
        {MARK_LABEL[DAY_MARK[day.mark]]}
      </Text>
    </View>
    {day.workouts.map(w => (
      <DayWorkout
        key={w.id}
        workout={w}
      />
    ))}
  </View>
)

type CalendarSectionProps = {
  /** Календарь друга — без исправления отметок */
  userId?: number
}

// Календарь месяца с отметками и деталями дня — порт widgets/stats/CalendarSection.tsx
export const CalendarSection = ({ userId }: CalendarSectionProps) => {
  // Текущий месяц фиксируем при открытии: дальше него листать некуда
  const [current] = useState(() => format(new Date(), 'yyyy-MM'))
  const [todayDay] = useState(() => new Date().getDate())
  // Месяц в параметрах экрана: с экрана тренировки «Назад» возвращает на тот же месяц
  const params = useLocalSearchParams<{ month?: string }>()
  const month = params.month ?? current
  const [selected, setSelected] = useState<string | null>(null)
  const calendar = useCalendar(month, userId)
  const day = useStatsDay(selected, userId)
  const own = userId == null
  const workouts = own && day.data?.date === selected ? day.data.workouts : []
  const target = dayLink(workouts, selected, month)

  useEffect(() => {
    if (target) router.push(target)
  }, [target])

  // Вернулись с экрана тренировки — выбор дня снимаем, иначе календарь сразу уведёт туда снова
  useFocusEffect(useCallback(() => () => setSelected(null), []))

  const first = parseISO(`${month}-01`)
  // Понедельник — первая колонка
  const lead = (first.getDay() + 6) % 7
  const marks = new Map((calendar.data ?? []).map(d => [d.date, d.mark]))
  const days = Array.from({ length: getDaysInMonth(first) }, (_, i) => {
    const date = `${month}-${String(i + 1).padStart(2, '0')}`
    return { day: i + 1, mark: DAY_MARK[marks.get(date) ?? 'REST'] }
  })
  const shift = (by: number) => {
    router.setParams({ month: format(addMonths(first, by), 'yyyy-MM') })
    setSelected(null)
  }
  const count = (mark: (typeof days)[number]['mark']) => days.filter(d => d.mark === mark).length
  // Итог месяца словами: без него регулярность приходится считать по клеткам
  const summary = calendar.data
    ? [
        pluralize(count('done'), WORKOUT_FORMS),
        count('skip') > 0 && pluralize(count('skip'), ['пропуск', 'пропуска', 'пропусков']),
        count('pause') > 0 && `${pluralize(count('pause'), DAY_FORMS)} на паузе`,
        count('plan') > 0 && `впереди по плану: ${count('plan')}`,
      ]
        .filter(Boolean)
        .join(', ')
    : undefined

  return (
    <MonthCalendar
      month={capitalize(formatDate(first, 'LLLL yyyy'))}
      lead={lead}
      days={days}
      selected={selected ? Number(selected.slice(-2)) : undefined}
      today={month === current ? todayDay : undefined}
      summary={summary}
      onSelect={d => {
        const date = `${month}-${String(d).padStart(2, '0')}`
        // Нажимается только день с тренировкой
        setSelected(date)
      }}
      onPrev={() => shift(-1)}
      onNext={month < current ? () => shift(1) : undefined}
    >
      {selected ? (
        <SoftQueryState
          query={day}
          rows={2}
          className=''
        >
          {d => (d.workouts.length ? <DayDetails day={d} /> : null)}
        </SoftQueryState>
      ) : null}
    </MonthCalendar>
  )
}
