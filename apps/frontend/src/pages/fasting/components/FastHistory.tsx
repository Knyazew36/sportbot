import { CheckIcon } from 'lucide-react'

import { useState } from 'react'

import {
  clockOf,
  type Fast,
  fastMinutesOf,
  formatFastDuration,
  isFastCompleted,
} from '@sportbot/api/entities/fasting'
import { formatDate } from '@/shared/lib/format'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftSection } from '@/shared/ui/kit/SoftSection'
import { Text } from '@/shared/ui/kit/Typography'

const PAGE = 5

type FastHistoryProps = {
  fasts: Fast[]
  onEdit: (fast: Fast) => void
}

// Законченные голодания, от новых к старым. Нажатие открывает правку: время записывают и задним числом
export const FastHistory = ({ fasts, onEdit }: FastHistoryProps) => {
  const [shown, setShown] = useState(PAGE)
  const finished = fasts.filter(f => f.endedAt)

  return (
    <SoftSection
      title='История'
      aside={finished.length ? `записей: ${finished.length}` : undefined}
    >
      {finished.length ? (
        <RowGroup>
          {finished.slice(0, shown).map(fast => (
            <Row
              key={fast.id}
              title={formatFastDuration(fastMinutesOf(fast))}
              meta={`${formatDate(fast.endedAt, 'EEEEEE, d MMM')} · ${clockOf(fast.startedAt)} → ${clockOf(fast.endedAt!)}`}
              trail={
                isFastCompleted(fast) ? (
                  <span
                    role='img'
                    aria-label='Цель взята'
                    className='bg-sb-blue text-sb-paper flex size-6 items-center justify-center rounded-full'
                  >
                    <CheckIcon
                      className='size-4'
                      strokeWidth={3}
                      aria-hidden
                    />
                  </span>
                ) : (
                  `из ${formatFastDuration(fast.targetMinutes)}`
                )
              }
              onClick={() => onEdit(fast)}
            />
          ))}
        </RowGroup>
      ) : (
        <Text
          size='sm'
          className='text-sb-ink/55 px-2'
        >
          Здесь появятся законченные голодания. Каждое можно поправить, если таймер нажат не вовремя.
        </Text>
      )}
      {finished.length > shown && (
        <SoftButton
          variant='tonal'
          onClick={() => setShown(shown + PAGE)}
        >
          Показать ещё
        </SoftButton>
      )}
    </SoftSection>
  )
}
