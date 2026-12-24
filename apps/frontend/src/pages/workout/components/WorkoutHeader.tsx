import { ChevronDownIcon, FlagIcon } from 'lucide-react'
import { type ReactNode, useState } from 'react'

import type { WorkoutItem } from '@sportbot/api/entities/workout'
import { cn } from '@/shared/lib/utils'
import { Poster, Text } from '@/shared/ui/kit/Typography'
import { Button } from '@/shared/ui/shadcn/animate-ui/components/buttons/button'

import { toLanes } from '../model/lanes'

import { ExerciseListSheet } from './ExerciseListSheet'
import { SyncStatus } from './SyncStatus'

type WorkoutHeaderProps = {
  title: string
  elapsed: ReactNode
  items: WorkoutItem[]
  /** Что на экране */
  shownId: number
  /** Что выполняется: не совпадает с экраном — идёт просмотр */
  workingId: number
  onPick: (id: number) => void
  onFinish: () => void
}

// Шапка в одну строку: где я и сколько осталось; список упражнений — в шторке по тапу
export const WorkoutHeader = ({ title, elapsed, items, shownId, workingId, onPick, onFinish }: WorkoutHeaderProps) => {
  const [open, setOpen] = useState(false)
  const lanes = toLanes(items, shownId, workingId)
  const index = lanes.findIndex(l => l.shown)
  const viewing = !lanes[index]!.working

  return (
    <header className='bg-background/90 backdrop-blur-glass sticky top-(--sb-top-inset) z-30'>
      <div className='px-gutter flex items-center gap-3 py-2'>
        <button
          type='button'
          className='flex h-8 cursor-pointer items-center gap-1.5'
          onClick={() => setOpen(true)}
          aria-label='Все упражнения'
        >
          <Poster
            as='span'
            size='sm'
          >
            {viewing ? 'Смотрю' : 'Делаю'} {index + 1} из {lanes.length}
          </Poster>
          <ChevronDownIcon className='size-4' />
        </button>
        <Text
          as='span'
          size='xs'
          tone='muted'
          className='min-w-0 flex-1 truncate text-right'
        >
          {elapsed}
        </Text>
        {/* Тихая кнопка: завершают раз за тренировку. Открывает окно «Завершить / Свернуть» */}
        <Button
          variant='outline'
          size='icon-xs'
          className='size-8'
          onClick={onFinish}
          aria-label='Завершить тренировку'
        >
          <FlagIcon className='size-4' />
        </Button>
      </div>
      <div
        className='flex gap-0.5'
        aria-hidden
      >
        {lanes.map(l => (
          <span
            key={l.key}
            className={cn('h-1 flex-1', l.shown && !l.working ? 'bg-(--sb-rest)' : 'bg-foreground/15')}
          >
            <span
              className={cn('block h-full', l.working ? 'bg-foreground' : 'bg-primary')}
              style={{ width: `${l.working ? 100 : Math.min(l.charge, 1) * 100}%` }}
            />
          </span>
        ))}
      </div>
      <SyncStatus />
      <ExerciseListSheet
        open={open}
        title={title}
        lanes={lanes}
        onClose={() => setOpen(false)}
        onPick={onPick}
      />
    </header>
  )
}
