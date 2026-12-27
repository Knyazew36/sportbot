import { CloudOffIcon } from 'lucide-react'

import type { DayToday } from '@sportbot/api/entities/day'
import { HeroCard } from '@/shared/ui/kit/HeroCard'
import { Poster, Text } from '@/shared/ui/kit/Typography'

import { complexTitleSize } from '../../model/day-summary'

// Тренировку завершили без сети: сервер ещё считает её идущей, а человек уже закончил.
// Вместо «Продолжить» — спокойное «засчитается само»
export const QueuedCard = ({ workout }: { workout: NonNullable<DayToday['workout']> }) => (
  <HeroCard
    tone='calm'
    className='mx-3'
  >
    <Poster
      as='h2'
      size={complexTitleSize(workout.complexName)}
      className='text-balance wrap-break-word'
    >
      {workout.complexName}
    </Poster>
    <div className='flex items-start gap-2'>
      <CloudOffIcon
        className='size-4.5 shrink-0 opacity-70'
        aria-hidden
      />
      <Text
        size='sm'
        className='opacity-70'
      >
        Сохранится, когда появится сеть. Приложение можно закрыть.
      </Text>
    </div>
  </HeroCard>
)
