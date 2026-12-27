import { Trash2Icon } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'

import {
  type Program,
  queueOf,
  useActivateProgram,
  useAddComplex,
  useDeleteProgram,
  useProgram,
  useReorderComplexes,
} from '@sportbot/api/entities/program'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { pluralize } from '@front-cmdt/utils/pluralize'
import { WORKOUT_FORMS } from '@/shared/lib/plural-forms'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen } from '@/shared/ui/kit/Screen'
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { arrangeBy } from '@/widgets/program-editor/arrange'
import { type ComplexListActions, ProgramComplexList } from '@/widgets/program-editor/ProgramComplexList'

import { ProgramNameForm } from './components/ProgramNameForm'
import { PublishBlock } from './components/PublishBlock'

// Каждая правка сразу уходит на сервер; пока перестановка сохраняется, показываем новый порядок, а не старый
const useListActions = (programId: number) => {
  const addComplex = useAddComplex()
  const reorderComplexes = useReorderComplexes()

  const actions: ComplexListActions = {
    addComplex: name => addComplex.mutateAsync({ programId, name }),
    reorderComplexes: ids => reorderComplexes.mutate({ programId, ids }),
  }

  const arrange = (program: Program) =>
    arrangeBy(program.complexes, reorderComplexes.isPending ? reorderComplexes.variables.ids : undefined)

  return { actions, arrange, adding: addComplex.isPending }
}

// Редактор программы (frontend-tz, 10.3): название и активность, тренировки и каталог;
// удаление в самом низу, чтобы не спорило с основными действиями. Упражнения правятся на странице тренировки
const ProgramEditorPage = () => {
  const programId = Number(useParams().programId)
  const navigate = useNavigate()
  const program = useProgram(programId)
  const activate = useActivateProgram()
  const remove = useDeleteProgram()
  const { actions, arrange, adding } = useListActions(programId)

  return (
    <Screen
      header={
        <SoftTopBar
          backTo={ROUTES.PROGRAMS}
          title={program.data?.name ?? 'Программа'}
          subtitle={
            program.data
              ? `${pluralize(queueOf(program.data.complexes).length, WORKOUT_FORMS)}${program.data.active ? ', активная' : ''}`
              : undefined
          }
          action={
            <SoftLink
              to={ROUTES.PROGRAMS}
              variant='success'
              size='sm'
            >
              Готово
            </SoftLink>
          }
          sticky
        />
      }
      className='gap-6 pt-4'
    >
      <QueryScreen query={program}>
        {p => (
          <>
            <div className='px-gutter flex flex-col gap-3'>
              <ProgramNameForm program={p} />
              {/* Активную видно по подзаголовку шапки — отдельная строка дублировала бы его */}
              {!p.active && (
                <SoftButton
                  variant='success'
                  size='sm'
                  className='self-end'
                  disabled={activate.isPending}
                  onClick={() => activate.mutate(p.id)}
                >
                  Сделать активной
                </SoftButton>
              )}
            </div>

            <ProgramComplexList
              complexes={arrange(p)}
              actions={actions}
              adding={adding}
              complexTo={complexId => buildPath(ROUTES.PROGRAM_COMPLEX, { programId: p.id, complexId })}
            />

            <PublishBlock program={p} />

            <div className='px-gutter'>
              <ConfirmAction
                trigger={
                  <SoftButton
                    variant='danger'
                    className='w-full'
                  />
                }
                title='Удалить программу?'
                description={
                  p.publication === 'DRAFT'
                    ? 'Программа и её тренировки пропадут. История тренировок сохранится.'
                    : 'Программа пропадёт и из каталога. У тех, кто её взял, копии останутся. История тренировок сохранится.'
                }
                confirmLabel='Удалить'
                onConfirm={() => remove.mutateAsync(p.id).then(() => navigate(ROUTES.PROGRAMS, { replace: true }))}
              >
                <Trash2Icon aria-hidden />
                Удалить программу
              </ConfirmAction>
            </div>
          </>
        )}
      </QueryScreen>
    </Screen>
  )
}

export default ProgramEditorPage
