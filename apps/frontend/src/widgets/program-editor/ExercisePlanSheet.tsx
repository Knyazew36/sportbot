import { BookOpenIcon, Link2Icon, Trash2Icon, Unlink2Icon } from 'lucide-react'

import { useState } from 'react'

import { type ComplexExerciseValues, type ProgramExercise, withSupersetTarget } from '@sportbot/api/entities/program'
import { SheetSection } from '@/shared/ui/kit/SheetSection'
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/shared/ui/shadcn/sheet'
import { ExerciseSheet } from '@/widgets/exercise-sheet/ExerciseSheet'

import { ExercisePlanForm } from './ExercisePlanForm'

type ExercisePlanSheetProps = {
  /** Открытое упражнение; null — шторка закрыта */
  exercise: ProgramExercise | null
  onClose: () => void
  onPlanChange: (id: number, plan: ComplexExerciseValues) => Promise<unknown>
  onRemove: (id: number) => void
  onUngroup: (id: number) => void
  /** Страница подбора упражнений в этот комплекс: из неё строится ссылка «Суперсет» */
  addExerciseTo: string
}

// Упражнение комплекса: план и действия. Техника — шторкой поверх: вместе с полями она не влезает в экран,
// а клавиатура закрыла бы остаток
export const ExercisePlanSheet = ({
  exercise,
  onClose,
  onPlanChange,
  onRemove,
  onUngroup,
  addExerciseTo,
}: ExercisePlanSheetProps) => {
  const [viewing, setViewing] = useState(false)

  // План сохраняется по уходу фокуса, а жест закрытия шторки фокус не снимает — снимаем сами
  const close = () => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    onClose()
  }

  return (
    <>
      <Sheet
        open={exercise !== null}
        onOpenChange={open => !open && close()}
      >
        <SheetContent>
          {exercise && (
            <>
              <SheetHeader>
                <SheetTitle>{exercise.name}</SheetTitle>
                <SheetDescription>{exercise.muscles || 'План упражнения'}</SheetDescription>
              </SheetHeader>
              <SheetSection className='min-h-0 gap-4 overflow-y-auto pb-6'>
                <ExercisePlanForm
                  key={exercise.id}
                  exercise={exercise}
                  onPlanChange={plan => onPlanChange(exercise.id, plan)}
                />
                <SoftButton
                  variant='tonal'
                  className='w-full'
                  onClick={() => setViewing(true)}
                >
                  <BookOpenIcon aria-hidden />
                  Техника
                </SoftButton>
                <div className='grid grid-cols-2 gap-2'>
                  {exercise.superset === null ? (
                    <SoftLink
                      to={withSupersetTarget(addExerciseTo, { joinItemId: exercise.id })}
                      aria-label={`Собрать суперсет с «${exercise.name}»`}
                    >
                      <Link2Icon aria-hidden />
                      Суперсет
                    </SoftLink>
                  ) : (
                    <SoftButton
                      onClick={() => {
                        onUngroup(exercise.id)
                        close()
                      }}
                    >
                      <Unlink2Icon aria-hidden />
                      Вынести
                    </SoftButton>
                  )}
                  <SoftButton
                    variant='danger'
                    aria-label={`Удалить «${exercise.name}» из тренировки`}
                    onClick={() => {
                      onRemove(exercise.id)
                      close()
                    }}
                  >
                    <Trash2Icon aria-hidden />
                    Удалить
                  </SoftButton>
                </div>
              </SheetSection>
            </>
          )}
        </SheetContent>
      </Sheet>
      <ExerciseSheet
        exercise={viewing && exercise ? { id: exercise.exerciseId, name: exercise.name } : null}
        onOpenChange={setViewing}
      />
    </>
  )
}
