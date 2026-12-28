import { pluralize } from '@front-cmdt/utils/pluralize'
import { WifiOffIcon, XIcon } from 'lucide-react'

import type { DayToday } from '@sportbot/api/entities/day'
import { useDiscardWorkout } from '@sportbot/api/entities/workout'
import { useIsOnline } from '@/shared/api'
import { ROUTES } from '@/shared/config/paths'
import { EXERCISE_OF_FORMS } from '@/shared/lib/plural-forms'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { HeroCard } from '@/shared/ui/kit/HeroCard'
import { KeyLink } from '@/shared/ui/kit/KeyButton'
import { SegmentBar } from '@/shared/ui/kit/SegmentBar'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Poster, Text } from '@/shared/ui/kit/Typography'

// Тренировка идёт: начата в боте или приложении, продолжается где удобно (frontend-tz, 4.1)
export const WorkCard = ({ workout }: { workout: NonNullable<DayToday['workout']> }) => {
  const discard = useDiscardWorkout()
  // Отмена удаляет тренировку на сервере — без сети её не сделать
  const online = useIsOnline()

  return (
    <>
      <HeroCard
        tone='work'
        className='mx-3'
      >
        <div className='flex flex-col gap-3'>
          <Text
            size='sm'
            className='wrap-break-word opacity-70'
          >
            {workout.complexName}
          </Text>
          <div className='flex flex-wrap items-end gap-x-3 gap-y-1'>
            <Poster
              as='span'
              size='4xl'
              numeric
            >
              {workout.done}
            </Poster>
            <Text
              as='span'
              size='lg'
              className='font-medium'
            >
              из {pluralize(workout.total, EXERCISE_OF_FORMS)}
            </Text>
          </div>
          <SegmentBar
            total={workout.total}
            done={workout.done}
          />
        </div>
        <KeyLink
          to={ROUTES.WORKOUT}
          tone='ink'
        >
          Продолжить
        </KeyLink>
      </HeroCard>

      {/* Отмена — как «Отменить» в боте: тренировка удаляется, очередь тренировок не сдвигается */}
      <div className='flex flex-col px-3'>
        <ConfirmAction
          trigger={
            <SoftButton
              variant='danger'
              disabled={!online}
            />
          }
          title='Отменить тренировку?'
          description={
            workout.done
              ? `Записанные подходы (${workout.done} из ${pluralize(workout.total, EXERCISE_OF_FORMS)}) удалятся. Очередь тренировок не сдвинется.`
              : 'Тренировка удалится, очередь тренировок не сдвинется.'
          }
          confirmLabel='Отменить тренировку'
          onConfirm={() => discard.mutateAsync(workout.id)}
        >
          {online ? <XIcon aria-hidden /> : <WifiOffIcon aria-label='Нет сети' />}
          Отменить тренировку
        </ConfirmAction>
      </div>
    </>
  )
}
