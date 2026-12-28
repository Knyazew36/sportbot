import { supersetLabels } from '@sportbot/api/entities/program'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { SoftTabs } from '@/shared/ui/kit/SoftTabs'

import { ExerciseSheet } from './ExerciseSheet'

type PlanExercise = { id: number; exerciseId: number; name: string; superset: number | null }

type PlanExerciseSheetProps = {
  /** Упражнения комплекса по порядку */
  exercises: PlanExercise[]
  /** id строки комплекса, а не упражнения справочника; null — шторка закрыта */
  openedId: number | null
  onOpenedChange: (id: number | null) => void
}

// Карточка упражнения из плана тренировки; суперсет — все участники в одной шторке
export const PlanExerciseSheet = ({ exercises, openedId, onOpenedChange }: PlanExerciseSheetProps) => {
  const opened = exercises.find(e => e.id === openedId)
  const members = opened && opened.superset !== null ? exercises.filter(e => e.superset === opened.superset) : []

  return (
    <ExerciseSheet
      exercise={opened ? { id: opened.exerciseId, name: opened.name } : null}
      onOpenChange={open => !open && onOpenedChange(null)}
      top={
        members.length > 1 && (
          <SoftTabs
            stretch
            ariaLabel='Упражнения суперсета'
            options={supersetLabels(members).map((label, i) => ({ value: String(members[i]!.id), label: label! }))}
            value={String(openedId)}
            onValueChange={id => onOpenedChange(Number(id))}
          />
        )
      }
      action={
        opened && (
          <SoftLink
            to={buildPath(ROUTES.EXERCISE, { exerciseId: opened.exerciseId })}
            variant='tonal'
            size='lg'
            className='w-full'
          >
            Подробнее в справочнике
          </SoftLink>
        )
      }
    />
  )
}
