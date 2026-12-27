import { pluralize } from '@front-cmdt/utils/pluralize'
import { TriangleAlertIcon } from 'lucide-react'

import { useState } from 'react'

import type { DayToday } from '@sportbot/api/entities/day'
import { planText } from '@sportbot/api/entities/program'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { EXERCISE_FORMS } from '@/shared/lib/plural-forms'
import { ButtonLink } from '@/shared/ui/kit/ButtonLink'
import { Rail, RailItem } from '@/shared/ui/kit/Rail'
import { SectionHead } from '@/shared/ui/kit/SectionHead'
import { Tile } from '@/shared/ui/kit/Tile'
import { Text, Title } from '@/shared/ui/kit/Typography'
import { ExerciseSheet } from '@/widgets/exercise-sheet/ExerciseSheet'

import { muscleList } from '../model/day-summary'

const TILE = 'flex min-h-[148px] flex-col justify-between gap-3'

// Разминка и кардио — не упражнения: та же плитка без номера и перехода
const ExtraTile = ({ title, note }: { title: string; note?: string }) => (
  <RailItem className='w-[150px]'>
    <Tile
      tone='outline'
      className={TILE}
    >
      <Text
        size='sm'
        className='font-semibold'
      >
        {note}
      </Text>
      <Title
        size='sm'
        className='line-clamp-3'
      >
        {title}
      </Title>
    </Tile>
  </RailItem>
)

// Состав тренировки лентой; тап по упражнению открывает его карточку
export const ExerciseRail = ({ complex }: { complex: NonNullable<DayToday['complex']> }) => {
  const [opened, setOpened] = useState<{ id: number; name: string } | null>(null)
  const count = complex.exercises.length

  return (
    <section className='flex flex-col gap-3'>
      <SectionHead
        title='Что в тренировке'
        action={
          count
            ? {
                label: `Все ${count}`,
                to: buildPath(ROUTES.TODAY_WORKOUT, { complexId: complex.id }),
              }
            : undefined
        }
      />

      {count === 0 ? (
        <Text className='text-sb-ink/55 px-5'>В тренировке пока нет упражнений. Добавь их в программе.</Text>
      ) : (
        <Rail aria-label={pluralize(count, EXERCISE_FORMS)}>
          {complex.warmupMinutes && (
            <ExtraTile
              title='Разминка'
              note={`${complex.warmupMinutes} мин`}
            />
          )}
          {complex.exercises.map((e, i) => (
            <RailItem
              key={e.id}
              className='w-[150px]'
            >
              <Tile
                className={TILE}
                onClick={() => setOpened({ id: e.exerciseId, name: e.name })}
              >
                <span className='flex items-center justify-between gap-2'>
                  <span className='flex items-center gap-1.5'>
                    <Title
                      as='span'
                      size='lg'
                      tone='primary'
                    >
                      {i + 1}
                    </Title>
                    {e.limitedZones.length > 0 && (
                      <TriangleAlertIcon
                        className='text-sb-blue size-4 shrink-0'
                        role='img'
                        aria-label={`нагружает ${e.limitedZones.join(', ')}`}
                      />
                    )}
                  </span>
                  <Text
                    as='span'
                    size='sm'
                    className='font-semibold whitespace-nowrap'
                  >
                    {planText(e.sets, e.repsMin, e.repsMax, e.measure)}
                  </Text>
                </span>
                <span className='flex min-w-0 flex-col gap-1'>
                  {e.superset !== null && (
                    <Text
                      as='span'
                      size='2xs'
                      className='text-sb-ink/55'
                    >
                      суперсет
                    </Text>
                  )}
                  <Title
                    as='span'
                    size='sm'
                    className='line-clamp-2'
                  >
                    {e.name}
                  </Title>
                  <Text
                    as='span'
                    size='2xs'
                    className='text-sb-ink/55 truncate'
                  >
                    {muscleList(e.muscles)}
                  </Text>
                </span>
              </Tile>
            </RailItem>
          ))}
          {complex.cardioName && (
            <ExtraTile
              title={complex.cardioName}
              note={complex.cardioMinutes ? `${complex.cardioMinutes} мин` : 'кардио'}
            />
          )}
        </Rail>
      )}

      <ExerciseSheet
        exercise={opened}
        onOpenChange={open => !open && setOpened(null)}
        action={
          opened && (
            <ButtonLink
              to={buildPath(ROUTES.EXERCISE, { exerciseId: opened.id })}
              variant='outline'
              size='lg'
              className='w-full'
            >
              Подробнее в справочнике
            </ButtonLink>
          )
        }
      />
    </section>
  )
}
