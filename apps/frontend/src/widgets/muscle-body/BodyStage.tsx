import type { ReactNode, RefObject } from 'react'

import { cn } from '@/shared/lib/utils'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'
import { Text } from '@/shared/ui/kit/Typography'

import type { Side } from './use-muscle-body'

const SIDES = [
  { value: 'front', label: 'Спереди' },
  { value: 'back', label: 'Сзади' },
] as const

type BodyStageProps = {
  hostRef: RefObject<HTMLDivElement | null>
  ready: boolean
  side: Side
  onTurn: (side: Side) => void
  /** Карта словами для экранного диктора */
  label: string
  className?: string
  children?: ReactNode
}

// Рамка объёмной фигуры: сцена, заглушка загрузки и переключатель стороны
export const BodyStage = ({ hostRef, ready, side, onTurn, label, className, children }: BodyStageProps) => (
  <div className={cn('bg-sb-sheet rounded-tile relative h-[min(440px,64vh)] overflow-hidden', className)}>
    <div
      ref={hostRef}
      role='img'
      aria-label={label}
      className='size-full overflow-hidden select-none'
    />
    {!ready && (
      <Text
        size='sm'
        tone='muted'
        className='pointer-events-none absolute inset-0 grid place-items-center'
      >
        Загружаю фигуру…
      </Text>
    )}
    <SoftTabs
      options={SIDES}
      value={side}
      onValueChange={onTurn}
      size='sm'
      ariaLabel='Сторона фигуры'
      className='absolute bottom-3 left-1/2 -translate-x-1/2'
    />
    {children}
  </div>
)
