import type { BodyLevel } from '@sportbot/api/lib/muscle-body'
import { Link } from 'react-router'

import type { ReactNode } from 'react'

import { Segmented } from '@/shared/ui/kit/Segmented'
import { Poster, Text } from '@/shared/ui/kit/Typography'


import { BodyLegend } from './BodyLegend'
import { useMuscleBody } from './use-muscle-body'

export type BodyItem = {
  code: string
  name: string
  level: BodyLevel
  /** Крупная цифра в подписи выбранной мышцы */
  value: string
  /** Слово под названием: «норма», «много» */
  note: string
}

type MuscleMap3DProps = {
  items: BodyItem[]
  /** Что значат ступени, от пустой мышцы к самой нагруженной */
  legend: readonly string[]
  /** Карта словами для экранного диктора */
  label: string
  /** Куда ведёт выбранная мышца; без него ссылки нет */
  linkTo?: (code: string) => string | undefined
  /** Что показать, если WebGL нет */
  fallback: ReactNode
  /** Мышцы заливаются на глазах: итог только что сделанной тренировки */
  reveal?: boolean
}

const SIDES = [
  { value: 'front', label: 'Спереди' },
  { value: 'back', label: 'Сзади' },
] as const

const FIGURES = [
  { value: 'male', label: 'М' },
  { value: 'female', label: 'Ж' },
] as const

// Объёмная карта нагрузки: фигуру крутят пальцем, тап по мышце приближает её и показывает подходы.
// Без WebGL остаётся плоская карта
export const MuscleMap3D = ({ items, legend, label, linkTo, fallback, reveal }: MuscleMap3DProps) => {
  const levels = Object.fromEntries(items.map(item => [item.code, item.level]))
  const { hostRef, selected, side, figure, ready, failed, turn, changeFigure } = useMuscleBody(levels, reveal)
  const current = items.find(item => item.code === selected)
  const link = current && linkTo?.(current.code)

  if (failed) return fallback

  return (
    <figure className='flex flex-col gap-3'>
      <div className='border-foreground bg-card relative h-[min(440px,64vh)] border-[1.5px]'>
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
        <Segmented
          options={FIGURES}
          value={figure}
          onValueChange={changeFigure}
          className='bg-card absolute top-2 right-2'
        />
        <Segmented
          options={SIDES}
          value={side}
          onValueChange={turn}
          className='bg-card absolute bottom-2 left-1/2 -translate-x-1/2'
        />
        {current && (
          <figcaption
            aria-live='polite'
            className='absolute top-2 left-3'
          >
            <Poster
              size='2xl'
              tone='primary'
              numeric
            >
              {current.value}
            </Poster>
            <Poster
              size='xs'
              className='mt-1'
            >
              {current.name}
            </Poster>
            <Text
              size='xs'
              tone='muted'
            >
              {current.note}
            </Text>
            {link && (
              <Link
                to={link}
                className='text-primary focus-visible:ring-ring inline-block py-1 underline underline-offset-4 outline-none focus-visible:ring-4'
              >
                <Text
                  as='span'
                  size='sm'
                >
                  Упражнения
                </Text>
              </Link>
            )}
          </figcaption>
        )}
      </div>
      <BodyLegend labels={legend} />
    </figure>
  )
}
