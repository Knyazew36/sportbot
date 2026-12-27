import type { BodyLevel } from '@sportbot/api/lib/muscle-body'
import { Link } from 'react-router'

import { Poster, Text, Title } from '@/shared/ui/kit/Typography'

import { BodyLegend } from './BodyLegend'
import { BodyStage } from './BodyStage'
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
  /** Мышцы заливаются на глазах: итог только что сделанной тренировки */
  reveal?: boolean
}

// Объёмная карта нагрузки: фигуру крутят пальцем, тап по мышце приближает её и показывает подходы.
// Без WebGL карты нет: те же цифры есть рядом словами и полосами
export const MuscleMap3D = ({ items, legend, label, linkTo, reveal }: MuscleMap3DProps) => {
  const levels = Object.fromEntries(items.map(item => [item.code, item.level]))
  const { hostRef, selected, side, ready, failed, turn } = useMuscleBody(levels, { reveal })
  const current = items.find(item => item.code === selected)
  const link = current && linkTo?.(current.code)

  if (failed) return null

  return (
    <figure className='flex flex-col gap-3'>
      <BodyStage
        hostRef={hostRef}
        ready={ready}
        side={side}
        onTurn={turn}
        label={label}
      >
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
            <Title
              size='sm'
              className='mt-1'
            >
              {current.name}
            </Title>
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
      </BodyStage>
      <BodyLegend labels={legend} />
    </figure>
  )
}
