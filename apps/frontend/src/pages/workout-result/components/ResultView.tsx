import { ArrowRightIcon, HouseIcon } from 'lucide-react'

import { type SharedWorkout } from '@sportbot/api/entities/workout'
import { ShareWorkoutButton } from '@/features/share-workout/ShareWorkoutButton'
import { ROUTES } from '@/shared/config/paths'
import { KeyLink } from '@/shared/ui/kit/KeyButton'
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'

import { ResultExercises } from './ResultExercises'
import { ResultHero } from './ResultHero'
import { ResultStats } from './ResultStats'

export const ResultView = ({ workout }: { workout: SharedWorkout }) => (
  <Screen
    header={
      <SoftTopBar
        title='Результат'
        subtitle={workout.isOwn ? undefined : workout.authorName}
        className='px-inset'
      />
    }
    footer={
      <StickyFooter className='flex flex-col items-stretch gap-2'>
        {workout.isOwn ? (
          <>
            <ShareWorkoutButton
              workoutId={workout.workoutId}
            />
            <SoftLink
              to={ROUTES.TODAY}
              size='lg'
            >
              <HouseIcon aria-hidden />
              Домой
            </SoftLink>
          </>
        ) : (
          // Чужой результат открывают из пересланной карточки — зовём тренироваться самому
          <KeyLink flat
            to={ROUTES.TODAY}
            tone='blue'
            icon={ArrowRightIcon}
          >
            Тренироваться
          </KeyLink>
        )}
      </StickyFooter>
    }
    className='gap-6 pt-2'
  >
    <ResultHero workout={workout} />
    <ResultStats workout={workout} />
    <ResultExercises workout={workout} />
  </Screen>
)

// Результат тренировки по ссылке из карточки «Поделиться»: открыть может любой пользователь бота
