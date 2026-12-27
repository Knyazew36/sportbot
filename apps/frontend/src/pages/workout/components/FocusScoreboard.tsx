import { timerFontSize } from '@/shared/ui/kit/timer-size'
import { Digits, Poster, Suffix, Text } from '@/shared/ui/kit/Typography'

import { useWorkoutElapsed } from '@/shared/lib/hooks/use-workout-elapsed'
import { LiveDot } from '@/shared/ui/kit/LiveDot'

import { MAX_PIPS } from './set-pips'
import { SetPips } from './SetPips'

export type FocusSets = {
  /** Крупная цифра: идущий подход, следующий на отдыхе, а при выполненном плане — сделанные */
  number: number
  done: number
  planned: number
  /** Что считаем: подход или круг суперсета */
  unit?: 'подход' | 'круг'
}

// Табло шапки: подход и общее время на равных ячейках — оба читаются с вытянутой руки, взгляд не ищет мелкую подпись
export const FocusScoreboard = ({ sets, startedAt }: { sets: FocusSets; startedAt: string }) => {
  const elapsed = useWorkoutElapsed(startedAt)
  const over = sets.planned > 0 && sets.number > sets.planned
  return (
    <dl className='grid grid-cols-2 gap-2'>
      <div className='bg-sb-sheet rounded-inner flex flex-col gap-2 p-3'>
        <dt className='flex h-4 items-center justify-between gap-2'>
          <Text
            as='span'
            size='xs'
            tone={over ? 'primary' : 'muted'}
            className='first-letter:uppercase'
          >
            {over ? 'сверх плана' : (sets.unit ?? 'подход')}
          </Text>
          {!over && sets.planned > 0 && sets.planned <= MAX_PIPS && <SetPips {...sets} />}
        </dt>
        <dd>
          <Poster
            size='xl'
            numeric
            tone={over ? 'primary' : 'inherit'}
            aria-label={`${sets.unit ?? 'подход'} ${sets.number}${sets.planned > 0 ? ` из ${sets.planned}` : ''}`}
          >
            <Digits>{String(sets.number)}</Digits>
            {sets.planned > 0 && (
              <Suffix className='text-muted-foreground ml-0.5'>
                /<Digits>{String(sets.planned)}</Digits>
              </Suffix>
            )}
          </Poster>
        </dd>
      </div>
      <div
        role='timer'
        aria-label={`Время тренировки ${elapsed}`}
        className='bg-sb-sheet rounded-inner flex flex-col gap-2 p-3'
      >
        <dt className='flex h-4 items-center gap-1.5'>
          <LiveDot />
          <Text
            as='span'
            size='xs'
            tone='muted'
          >
            Всего
          </Text>
        </dt>
        <dd>
          <Poster
            size='xl'
            numeric
            className='whitespace-nowrap'
            // Место — половина ширины экрана без полей ячейки
            style={timerFontSize(elapsed, '34px', 'calc(min(100vw, 440px) / 2 - 48px)')}
          >
            <Digits>{elapsed}</Digits>
          </Poster>
        </dd>
      </div>
    </dl>
  )
}
