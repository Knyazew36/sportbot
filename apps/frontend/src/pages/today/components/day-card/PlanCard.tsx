import { pluralize } from '@front-cmdt/utils/pluralize'
import { DumbbellIcon, LayersIcon, ShuffleIcon, TimerIcon } from 'lucide-react'
import { Link } from 'react-router'

import type { DayToday } from '@sportbot/api/entities/day'
import { queueIndexOf, queueOf } from '@sportbot/api/entities/program'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { EXERCISE_FORMS, SET_FORMS } from '@/shared/lib/plural-forms'
import { HeroCard, HeroChip, HeroFacts, HeroIconButton } from '@/shared/ui/kit/HeroCard'
import { KeyLink } from '@/shared/ui/kit/KeyButton'
import { Poster, Text } from '@/shared/ui/kit/Typography'

import { complexTitleSize, dayCta, mainMuscles } from '../../model/day-summary'

// Тренировочный день, тренировки ещё не было: тренировка по очереди и «Начать»
export const PlanCard = ({ day, onOpenOther }: { day: DayToday; onOpenOther: () => void }) => {
  const complex = day.complex!
  const queue = queueOf(day.complexes)
  const index = queueIndexOf(day.complexes, complex.id)
  const isVariant = day.complexes.some(c => c.id === complex.id && c.variantOfId !== null)
  const place = `${index + 1} из ${queue.length}`
  const sets = complex.exercises.reduce((sum, e) => sum + e.sets, 0)
  const muscles = mainMuscles(complex.exercises)
  const cta = dayCta(day)
  const facts = [
    { icon: DumbbellIcon, text: pluralize(complex.exercises.length, EXERCISE_FORMS) },
    { icon: LayersIcon, text: pluralize(sets, SET_FORMS) },
    ...(complex.warmupMinutes ? [{ icon: TimerIcon, text: `разминка ${complex.warmupMinutes} мин` }] : []),
  ]

  return (
    <HeroCard
      tone='plan'
      className='relative mx-3'
    >
      <div className='flex items-center justify-between gap-3'>
        <HeroChip>
          {complex.byQueue ? `По очереди, ${place}` : isVariant ? `Вариант, ${place}` : 'Вне очереди'}
        </HeroChip>
        <HeroIconButton
          icon={ShuffleIcon}
          aria-label='Другая тренировка'
          disabled={day.complexes.length < 2}
          className='relative z-10 disabled:pointer-events-auto'
          onClick={onOpenOther}
        />
      </div>
      <div className='flex flex-col gap-2.5'>
        <Poster
          as='h2'
          size={complexTitleSize(complex.name)}
          className='text-balance wrap-break-word'
        >
          {/* Зона нажатия растянута на всю карточку: тап открывает состав, кнопки лежат поверх */}
          <Link
            to={buildPath(ROUTES.TODAY_WORKOUT, { complexId: complex.id })}
            className='after:rounded-hero outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-(--sb-focus,var(--sb-blue))'
          >
            {complex.name}
          </Link>
        </Poster>
        {muscles && <Text className='opacity-85'>{muscles}</Text>}
      </div>
      <HeroFacts items={facts} />
      {cta && (
        <KeyLink
          to={cta.to}
          className='relative z-10 disabled:pointer-events-auto'
        >
          Начать тренировку
        </KeyLink>
      )}
    </HeroCard>
  )
}
