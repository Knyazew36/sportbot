import type { ReactNode } from 'react'

import { type CatalogKind, exerciseGuide, stretchGuide, useCatalogExercise, useCatalogStretch } from '@sportbot/api/entities/catalog'
import { toAssetUrl } from '@/shared/api'
import { FactList, FactRow } from '@/shared/ui/kit/FactRow'
import { MistakeList } from '@/shared/ui/kit/MistakeList'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { StepList } from '@/shared/ui/kit/StepList'
import { Tile } from '@/shared/ui/kit/Tile'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'
import { CatalogMedia } from '@/widgets/catalog/CatalogMedia'
import { ImageCredit } from '@/widgets/catalog/ImageCredit'

type ExerciseSheetProps = {
  /** Открытое упражнение; null — шторка закрыта. Название сразу в заголовке, пока карточка грузится */
  exercise: { id: number; name: string } | null
  /** Растяжка показывается своей карточкой: удержание и «как делать» вместо техники */
  kind?: CatalogKind
  onOpenChange: (open: boolean) => void
  /** Над карточкой: переключатель участников суперсета */
  top?: ReactNode
  /** Действие внизу шторки: «Заменить на это», «Подробнее» */
  action?: ReactNode
}

const names = (muscles: { name: string }[]) => muscles.map(m => m.name).join(', ')

// Шаги и ошибки — по тихой плитке на блок
const Guide = ({ title, steps, mistakes }: { title: string; steps: string[]; mistakes: string[] }) => (
  <>
    {steps.length > 0 && (
      <SheetSection title={title}>
        <Tile>
          <StepList items={steps} />
        </Tile>
      </SheetSection>
    )}
    {mistakes.length > 0 && (
      <SheetSection title='Ошибки'>
        <Tile>
          <MistakeList items={mistakes} />
        </Tile>
      </SheetSection>
    )}
  </>
)

// Карточка упражнения: фото, мышцы, техника
const ExerciseDetails = ({ id }: { id: number }) => {
  const exercise = useCatalogExercise(id)
  return (
    <QueryScreen
      query={exercise}
      className='mx-gutter'
    >
      {e => {
        const { steps, mistakes } = exerciseGuide(e)
        return (
          <>
            <SheetSection>
              <CatalogMedia
                start={toAssetUrl(e.imageUrl) ?? null}
                end={toAssetUrl(e.imageEndUrl) ?? null}
                alt={e.name}
              />
              <ImageCredit credit={e.imageCredit} />
              <FactList>
                <FactRow
                  label='Основные'
                  value={names(e.primaryMuscles)}
                />
                {e.secondaryMuscles.length > 0 && (
                  <FactRow
                    label='Помогают'
                    value={names(e.secondaryMuscles)}
                  />
                )}
              </FactList>
            </SheetSection>
            <Guide
              title='Техника'
              steps={steps}
              mistakes={mistakes}
            />
          </>
        )
      }}
    </QueryScreen>
  )
}

// Карточка растяжки: фото, мышцы, удержание, как делать
const StretchDetails = ({ id }: { id: number }) => {
  const stretch = useCatalogStretch(id)
  return (
    <QueryScreen
      query={stretch}
      className='mx-gutter'
    >
      {s => {
        const guide = stretchGuide(s)
        return (
          <>
            <SheetSection>
              <CatalogMedia
                start={toAssetUrl(s.imageUrl) ?? null}
                end={toAssetUrl(s.imageEndUrl) ?? null}
                alt={s.name}
              />
              <ImageCredit credit={s.imageCredit} />
              <FactList>
                <FactRow
                  label='Мышцы'
                  value={names(s.muscles)}
                />
                <FactRow
                  label='Удержание'
                  value={`${s.holdSeconds} с${s.perSide ? ', на каждую сторону' : ''}`}
                />
              </FactList>
            </SheetSection>
            <Guide
              title='Как делать'
              steps={guide.steps}
              mistakes={guide.mistakes}
            />
          </>
        )
      }}
    </QueryScreen>
  )
}

// Что за упражнение, не уходя с экрана: замена на тренировке, состав шаблона, похожие в модерации
export const ExerciseSheet = ({ exercise, kind = 'exercise', onOpenChange, top, action }: ExerciseSheetProps) => (
  <Sheet
    open={exercise != null}
    onOpenChange={onOpenChange}
  >
    <SheetContent fullHeight>
      <SheetHeader>
        <SheetTitle>{exercise?.name}</SheetTitle>
        <SheetDescription className='sr-only'>
          {kind === 'exercise' ? 'Карточка упражнения' : 'Карточка растяжки'}
        </SheetDescription>
      </SheetHeader>
      <div className='min-h-0 flex-1 overflow-y-auto pt-2 pb-2'>
        {top && <div className='px-gutter pb-4'>{top}</div>}
        {exercise && (kind === 'exercise' ? <ExerciseDetails id={exercise.id} /> : <StretchDetails id={exercise.id} />)}
      </div>
      <div className='px-gutter pt-2 pb-6'>{action}</div>
    </SheetContent>
  </Sheet>
)
