import type { SharedWorkout } from '@sportbot/api/entities/workout'
import { pluralize } from '@front-cmdt/utils/pluralize'
import { Rise } from '@/shared/ui/kit/Reveal'
import { StatTiles } from '@/shared/ui/kit/StatTiles'
import { Text } from '@/shared/ui/kit/Typography'
import { EXERCISE_FORMS, SET_FORMS } from '@/shared/lib/plural-forms'

// Цифры итога: подходы, упражнения, серия, тоннаж и кардио
export const ResultStats = ({ workout }: { workout: SharedWorkout }) => (
  <Rise className='px-gutter'>
    <StatTiles
      items={[
        { label: pluralize(workout.sets, SET_FORMS, { withCount: false }), value: workout.sets },
        { label: pluralize(workout.exercisesTotal, EXERCISE_FORMS, { withCount: false }), value: `${workout.exercisesDone}/${workout.exercisesTotal}` },
        { label: 'серия', value: pluralize(workout.currentStreak, ['день', 'дня', 'дней']) },
      ]}
    />
    {workout.tonnage > 0 && (
      <Text
        size='sm'
        tone='muted'
        className='mt-3 px-2'
      >
        Поднято за тренировку: {workout.tonnage.toLocaleString('ru-RU')} кг
      </Text>
    )}
    {workout.cardioName && (
      <Text
        size='sm'
        tone='muted'
        className='mt-1 px-2'
      >
        Кардио в конце: {workout.cardioName}
        {workout.cardioMinutes ? `, ${workout.cardioMinutes} мин` : ''}
      </Text>
    )}
  </Rise>
)
