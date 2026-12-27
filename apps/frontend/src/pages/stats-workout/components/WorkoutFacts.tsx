import { pluralize } from '@front-cmdt/utils/pluralize'
import { PencilIcon } from 'lucide-react'

import { type WorkoutSummary } from '@sportbot/api/entities/workout'
import { EXERCISE_FORMS, SET_FORMS } from '@/shared/lib/plural-forms'
import { Rise } from '@/shared/ui/kit/Reveal'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { StatTiles } from '@/shared/ui/kit/StatTiles'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text } from '@/shared/ui/kit/Typography'


type WorkoutFactsProps = {
  summary: WorkoutSummary
  /** Правка подходов; те же day/month — правка вернёт сюда же */
  editTo: string
}

// Цифры тренировки: подходы, упражнения, минуты, тоннаж, кардио и вход в правку подходов
export const WorkoutFacts = ({ summary: s, editTo }: WorkoutFactsProps) => (
  <Rise className='px-gutter flex flex-col gap-2'>
    <StatTiles
      items={[
        { label: pluralize(s.sets, SET_FORMS, { withCount: false }), value: s.sets },
        {
          label: pluralize(s.exercisesTotal, EXERCISE_FORMS, { withCount: false }),
          value: `${s.exercisesDone}/${s.exercisesTotal}`,
        },
        { label: 'минут', value: s.minutes },
      ]}
    />
    {(s.tonnage > 0 || s.cardioName) && (
      <Tile className='flex flex-col gap-1.5'>
        {s.tonnage > 0 && (
          <Text size='sm'>
            Поднято за тренировку: {s.tonnage.toLocaleString('ru-RU')} кг
            {s.tonnageRecord && `, рекорд, было ${s.tonnageRecord.previous.toLocaleString('ru-RU')} кг`}
          </Text>
        )}
        {s.cardioName && (
          <Text size='sm'>
            Кардио в конце: {s.cardioName}
            {s.cardioMinutes ? `, ${s.cardioMinutes} мин` : ''}
          </Text>
        )}
      </Tile>
    )}
    {/* Подходы есть — их можно поправить; в простом режиме править нечего */}
    {s.sets > 0 && (
      <SoftLink
        to={editTo}
        variant='tonal'
        className='w-full'
      >
        <PencilIcon aria-hidden />
        Исправить подходы
      </SoftLink>
    )}
  </Rise>
)
