import { TriangleAlertIcon } from 'lucide-react'

import type { WorkoutItem } from '@sportbot/api/entities/workout'
import { toAssetUrl } from '@/shared/api'
import { MediaTile } from '@/shared/ui/kit/MediaTile'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Text, Title } from '@/shared/ui/kit/Typography'

import type { ExerciseView } from '../model/use-exercise-view'

type ExerciseTitleProps = {
  item: WorkoutItem
  view: ExerciseView
  /** Карточка в ленте суперсета: «A1 из 2» */
  label?: string
  /** В суперсете заголовок экрана — сам суперсет, упражнение на уровень ниже */
  as?: 'h1' | 'h2'
  onTechnique: () => void
}

// Что за упражнение, одной строкой: миниатюра вместо обложки — узнать хватает, а первый экран остаётся подходу.
// Крупные фото и подпись автора — в «Технике», миниатюра открывает её же
export const ExerciseTitle = ({ item, view, label, as = 'h1', onTechnique }: ExerciseTitleProps) => {
  const caption = [view.status, label, item.muscles].filter(Boolean).join(', ')

  return (
    <Rise className='flex items-start gap-3 px-1'>
      <button
        type='button'
        onClick={onTechnique}
        aria-label={`Техника: ${item.name}`}
        className='rounded-field focus-visible:ring-ring/25 outline-none focus-visible:ring-4'
      >
        <MediaTile
          src={toAssetUrl(item.imageUrl) ?? null}
          alt=''
          className='size-16'
        />
      </button>
      <div className='flex min-w-0 flex-1 flex-col gap-1'>
        <Title
          as={as}
          size='xl'
          className='hyphens-auto'
        >
          {item.name}
        </Title>
        {caption && (
          <Text
            size='xs'
            tone='muted'
            className='first-letter:uppercase'
          >
            {caption}
          </Text>
        )}
        {item.limitedZones.length > 0 && (
          <Text
            size='xs'
            className='flex items-center gap-1.5'
          >
            <TriangleAlertIcon
              className='size-3.5 shrink-0'
              aria-hidden
            />
            нагружает {item.limitedZones.join(', ')}
          </Text>
        )}
      </div>
    </Rise>
  )
}
