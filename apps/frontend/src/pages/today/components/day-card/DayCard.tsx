import type { DayToday } from '@sportbot/api/entities/day'

import { DoneCard } from './DoneCard'
import { EmptyCard } from './EmptyCard'
import { MissedCard } from './MissedCard'
import { PauseCard } from './PauseCard'
import { PlanCard } from './PlanCard'
import { QueuedCard } from './QueuedCard'
import { RestCard } from './RestCard'
import { WorkCard } from './WorkCard'

type DayCardProps = {
  day: DayToday
  finishQueued: boolean
  suggestPause: boolean
  onOpenOther: () => void
}

// Одна карточка на состояние дня: ответ на «что мне сейчас делать»
export const DayCard = ({ day, finishQueued, suggestPause, onOpenOther }: DayCardProps) => {
  switch (day.state) {
    case 'TRAINING':
      // Комплекс дня не нашёлся — программа пустая
      return day.complex ? (
        <PlanCard
          key={day.state}
          day={day}
          onOpenOther={onOpenOther}
        />
      ) : (
        <EmptyCard key='NO_PROGRAM' />
      )
    case 'IN_PROGRESS':
      if (!day.workout) return null
      return finishQueued ? (
        <QueuedCard
          key='queued'
          workout={day.workout}
        />
      ) : (
        <WorkCard
          key={day.state}
          workout={day.workout}
        />
      )
    case 'DONE':
      return (
        <DoneCard
          key={day.state}
          day={day}
        />
      )
    case 'REST':
      return (
        <RestCard
          key={day.state}
          day={day}
        />
      )
    case 'MISSED':
      return (
        <MissedCard
          key={day.state}
          day={day}
          suggestPause={suggestPause}
        />
      )
    case 'PAUSE':
      return day.pause ? (
        <PauseCard
          key={day.state}
          pause={day.pause}
        />
      ) : null
    case 'NO_PROGRAM':
      return <EmptyCard key={day.state} />
  }
}
