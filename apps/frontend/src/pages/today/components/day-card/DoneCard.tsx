import { pluralize } from '@front-cmdt/utils/pluralize'
import { ArrowRightIcon } from 'lucide-react'

import type { DayToday } from '@sportbot/api/entities/day'
import { useWorkoutSummary } from '@sportbot/api/entities/workout'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { DAY_FORMS, EXERCISE_OF_FORMS, SET_FORMS, WORKOUT_FORMS } from '@/shared/lib/plural-forms'
import { HeroCard, HeroChip, HeroStat, HeroStats } from '@/shared/ui/kit/HeroCard'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { Poster, Text } from '@/shared/ui/kit/Typography'

import { streakNote } from '../../model/streak-note'

// Цифры сегодняшней тренировки. Пока грузятся — пусто, чтобы карточка не мигала скелетом
const DoneStats = ({ workoutId }: { workoutId: number }) => {
  const summary = useWorkoutSummary(workoutId)
  if (summary.isPending) return null

  return (
    <QueryScreen
      query={summary}
      className=''
    >
      {s =>
        s.sets > 0 ? (
          <div className='flex flex-col gap-3'>
            <HeroStats>
              <HeroStat
                value={s.minutes}
                label='мин'
              />
              <HeroStat
                value={s.sets}
                label={pluralize(s.sets, SET_FORMS, { withCount: false })}
              />
              <HeroStat
                value={s.exercisesDone}
                label={`из ${pluralize(s.exercisesTotal, EXERCISE_OF_FORMS)}`}
              />
            </HeroStats>
            {s.tonnage > 0 && (
              <Text
                size='sm'
                className='opacity-70'
              >
                Поднято за тренировку: {s.tonnage.toLocaleString('ru-RU')} кг
              </Text>
            )}
          </div>
        ) : (
          <Text
            size='sm'
            className='opacity-70'
          >
            Засчитано без записи подходов, по плану.
          </Text>
        )
      }
    </QueryScreen>
  )
}

// Засчитано: серия крупно, цифры тренировки и переход в журнал
export const DoneCard = ({ day }: { day: DayToday }) => (
  <HeroCard
    tone='done'
    className='mx-3'
  >
    <HeroChip className='self-start'>
      {day.workoutsToday > 1 ? `${pluralize(day.workoutsToday, WORKOUT_FORMS)} сегодня` : 'Тренировка засчитана'}
    </HeroChip>
    <div className='flex flex-col gap-2.5'>
      <Poster
        as='h2'
        size='3xl'
      >
        {pluralize(day.streak.current, DAY_FORMS)} подряд
      </Poster>
      <Text className='opacity-70'>{streakNote(day.streak)}</Text>
    </div>
    {/* Без тренировки — день отмечен исправлением «тренировка была» */}
    {day.workout && (
      <>
        <DoneStats workoutId={day.workout.id} />
        <SoftLink
          to={buildPath(ROUTES.WORKOUT_SUMMARY, { workoutId: day.workout.id })}
          variant='paper'
          size='lg'
        >
          Журнал тренировки
          <ArrowRightIcon aria-hidden />
        </SoftLink>
      </>
    )}
  </HeroCard>
)
