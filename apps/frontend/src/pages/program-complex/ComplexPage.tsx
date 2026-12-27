import { useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router'

import {
  type Program,
  programKeys,
  useDeleteComplex,
  useDeleteComplexExercise,
  useProgram,
  useRenameComplex,
  useSetComplexWarmup,
  useReorderComplexExercises,
  useUngroupComplexExercise,
  useUngroupSuperset,
  useUpdateComplexExercise,
} from '@sportbot/api/entities/program'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen } from '@/shared/ui/kit/Screen'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { ComplexEditor } from '@/widgets/program-editor/ComplexEditor'
import { useComplexEditing } from '@/widgets/program-editor/use-complex-editing'

import { ComplexVariants } from './components/ComplexVariants'
import { VariantHint } from './components/VariantHint'

// Правки уходят на сервер по очереди; удаление упражнения и разборку суперсета можно отменить 3 секунды
const useComplexActions = (programId: number, complexId: number, onDeleted: () => void) => {
  const queryClient = useQueryClient()
  const renameComplex = useRenameComplex()
  const setWarmup = useSetComplexWarmup()
  const deleteComplex = useDeleteComplex()
  const updateExercise = useUpdateComplexExercise()
  const deleteExercise = useDeleteComplexExercise()
  const reorderExercises = useReorderComplexExercises()
  const ungroupExercise = useUngroupComplexExercise()
  const ungroupSuperset = useUngroupSuperset()

  return useComplexEditing({
    mutations: {
      renameComplex: (id, name) => renameComplex.mutateAsync({ id, name }),
      setWarmup: (id, warmupMinutes) => setWarmup.mutateAsync({ id, warmupMinutes }),
      deleteComplex: id => deleteComplex.mutateAsync(id),
      updateExercise: (id, plan) => updateExercise.mutateAsync({ id, ...plan }),
      deleteExercise: id => deleteExercise.mutateAsync(id),
      reorderExercises: (id, ids) => reorderExercises.mutateAsync({ complexId: id, ids }),
      ungroupExercise: id => ungroupExercise.mutateAsync(id),
      ungroupSuperset: (id, superset) => ungroupSuperset.mutateAsync({ complexId: id, superset }),
    },
    readComplex: () =>
      queryClient.getQueryData<Program>(programKeys.detail(programId))?.complexes.find(c => c.id === complexId),
    onDeleted,
  })
}

// Комплекс программы на отдельной странице (frontend-tz, 10.3): название и упражнения с планом.
// Отдельно от списка комплексов, чтобы редактор программы не превращался в стену полей
const ComplexPage = () => {
  const params = useParams()
  const programId = Number(params.programId)
  const complexId = Number(params.complexId)
  const navigate = useNavigate()
  const program = useProgram(programId)
  const back = buildPath(ROUTES.PROGRAM, { programId })
  const { view, actions } = useComplexActions(programId, complexId, () => navigate(back, { replace: true }))
  const pick = (p: Program) => {
    const complex = p.complexes.find(c => c.id === complexId)
    return complex && view(complex)
  }

  return (
    <Screen
      header={
        <SoftTopBar
          backTo={back}
          sticky
          title={program.data?.complexes.find(c => c.id === complexId)?.name ?? 'Тренировка'}
          action={
            // Правки уже ушли на сервер по ходу; кнопка подтверждает и возвращает в программу
            <SoftLink
              to={back}
              size='sm'
              variant='success'
            >
              Сохранить
            </SoftLink>
          }
        />
      }
      className='gap-6 pt-4'
    >
      <QueryScreen
        query={program}
        isEmpty={p => !pick(p)}
        empty={{ title: 'Тренировки нет', description: 'Её уже удалили. Вернись в программу.' }}
      >
        {p => {
          const complex = pick(p)
          const base = p.complexes.find(c => c.id === complex?.variantOfId)
          return (
            complex && (
              <ComplexEditor
                complex={complex}
                actions={actions(complex)}
                addExerciseTo={buildPath(ROUTES.PROGRAM_ADD_EXERCISE, { programId, complexId })}
                intro={base && <VariantHint baseName={base.name} />}
                extra={
                  <ComplexVariants
                    program={p}
                    complex={complex}
                  />
                }
              />
            )
          )
        }}
      </QueryScreen>
    </Screen>
  )
}

export default ComplexPage
