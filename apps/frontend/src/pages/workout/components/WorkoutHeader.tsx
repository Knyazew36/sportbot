import { ChevronDownIcon, FlagIcon } from 'lucide-react'
import { type ReactNode, useState } from 'react'

import type { WorkoutItem } from '@sportbot/api/entities/workout'
import { cn } from '@/shared/lib/utils'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { Text, Title } from '@/shared/ui/kit/Typography'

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
      <div className='px-gutter flex items-center gap-3 py-1.5'>
        <SoftButton
          variant='tonal'
          className='pr-4'
          onClick={() => setOpen(true)}
          aria-label='Все упражнения'
        >
          <Title
            as='span'
            size='sm'
          >
            {viewing ? 'Смотрю' : 'Делаю'} {index + 1} из {lanes.length}
          </Title>
          <ChevronDownIcon aria-hidden />
        </SoftButton>
        <Text
          as='span'
          size='sm'
          tone='muted'
          className='min-w-0 flex-1 truncate text-right'
        >
          {elapsed}
        </Text>
        {/* Тихая кнопка: завершают раз за тренировку. Открывает окно «Завершить / Свернуть» */}
        <SoftButton
          variant='tonal'
          size='icon'
          className='size-12'
          onClick={onFinish}
          aria-label='Завершить тренировку'
        >
          <FlagIcon aria-hidden />
        </SoftButton>
      </div>
      <div
        className='px-gutter flex gap-1 pb-1'
        aria-hidden
      >
        {lanes.map(l => (
          <span
            key={l.key}
            className={cn(
              'h-1.5 flex-1 overflow-hidden rounded-full',
              l.shown && !l.working ? 'bg-(--sb-rest)' : 'bg-foreground/10',
            )}
          >
            <span
              className={cn('block h-full rounded-full', l.working ? 'bg-foreground' : 'bg-primary')}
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
