import { PencilLineIcon, PlusIcon } from 'lucide-react'
import { useParams } from 'react-router'

import { useState } from 'react'

import { exerciseGuide, useCatalogExercise } from '@sportbot/api/entities/catalog'
import { complexLetter, useActiveProgram, useAddComplexExercises, queueIndexOf } from '@sportbot/api/entities/program'
import { ROUTES } from '@/shared/config/paths'
import { KeyButton } from '@/shared/ui/kit/KeyButton'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen, StickyFooter } from '@/shared/ui/kit/Screen'
import { SoftButton } from '@/shared/ui/kit/SoftButton'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { AddToComplexSheet } from '@/widgets/catalog/AddToComplexSheet'
import { ExerciseEditSheet } from '@/widgets/catalog/ExerciseEditSheet'
import { CatalogGuide } from '@/widgets/catalog-guide/CatalogGuide'

import { ExerciseHero } from './components/ExerciseHero'
import { ExerciseMuscles } from './components/ExerciseMuscles'
import { ExerciseVariants } from './components/ExerciseVariants'
import { OverlaySheet } from './components/OverlaySheet'
import { OwnVideoSection } from './components/OwnVideoSection'

// Карточка упражнения (frontend-tz, 11.2)
const ExercisePage = () => {
  const exerciseId = Number(useParams().exerciseId)
  const exercise = useCatalogExercise(exerciseId)
  const program = useActiveProgram()
  const add = useAddComplexExercises()
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [overlayOpen, setOverlayOpen] = useState(false)

  return (
    <Screen
      header={
        <SoftTopBar
          backTo={ROUTES.LIBRARY}
          sticky
        />
      }
      footer={
        exercise.data && (
          <StickyFooter className='flex-nowrap items-start'>
            <SoftButton
              size='icon'
              className='size-14'
              onClick={() => setEditOpen(true)}
              aria-label='Предложить правку'
            >
              <PencilLineIcon aria-hidden />
            </SoftButton>
            <KeyButton
              icon={PlusIcon}
              className='min-w-0 flex-1'
              disabled={!program.data}
              onClick={() => setAddOpen(true)}
            >
              {program.data ? 'В тренировку' : 'Нет активной программы'}
            </KeyButton>
          </StickyFooter>
        )
      }
      className='gap-6 pt-2'
    >
      <QueryScreen query={exercise}>
        {e => (
          <>
            <ExerciseHero exercise={e} />
            <ExerciseMuscles exercise={e} />
            <CatalogGuide
              guide={exerciseGuide(e)}
              title='Техника'
            />
            {/* Ответ, сохранённый в кэше до появления поля, приходит без него */}
            <ExerciseVariants variants={e.variants ?? []} />
            <OwnVideoSection onOpen={() => setOverlayOpen(true)} />

            {program.data && (
              <AddToComplexSheet
                open={addOpen}
                onOpenChange={setAddOpen}
                program={program.data.name}
                complexes={program.data.complexes.map(c => ({
                  id: c.id,
                  // У варианта буква его основной тренировки
                  letter: complexLetter(queueIndexOf(program.data.complexes, c.id)),
                  title: c.name,
                  count: c.exercises.length,
                }))}
                onPick={complexId => add.mutateAsync({ complexId, exerciseIds: [e.id] })}
              />
            )}
            <OverlaySheet
              open={overlayOpen}
              onOpenChange={setOverlayOpen}
              exercise={e}
              program={program.data ?? undefined}
            />
            <ExerciseEditSheet
              open={editOpen}
              onOpenChange={setEditOpen}
              exercise={e}
            />
          </>
        )}
      </QueryScreen>
    </Screen>
  )
}

export default ExercisePage
