import { Trash2Icon } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'

import {
  useAddTemplateComplex,
  useAdminTemplate,
  useDeleteTemplate,
  useReorderTemplateComplexes,
} from '@sportbot/api/entities/admin'
import type { Program } from '@sportbot/api/entities/program'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { pluralize } from '@front-cmdt/utils/pluralize'
import { ConfirmAction } from '@/shared/ui/kit/ConfirmAction'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Rise } from '@/shared/ui/kit/Reveal'
import { Screen } from '@/shared/ui/kit/Screen'
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'
import { arrangeBy } from '@/widgets/program-editor/arrange'
import { type ComplexListActions, ProgramComplexList } from '@/widgets/program-editor/ProgramComplexList'

import { TemplateMetaForm } from './components/TemplateMetaForm'
import { TemplatePublishTile } from './components/TemplatePublishTile'

const BACK = `${ROUTES.ADMIN}?tab=templates`

// Пока перестановка сохраняется, показываем новый порядок, а не старый
const useTemplateActions = (templateId: number) => {
  const addComplex = useAddTemplateComplex()
  const reorderComplexes = useReorderTemplateComplexes()

  const actions: ComplexListActions = {
    addComplex: name => addComplex.mutateAsync({ templateId, name }),
    reorderComplexes: ids => reorderComplexes.mutate({ templateId, ids }),
  }

  const arrange = (template: Program) =>
    arrangeBy(template.complexes, reorderComplexes.isPending ? reorderComplexes.variables.ids : undefined)

  return { actions, arrange, adding: addComplex.isPending }
}

// Редактор шаблона: тот же, что у программ пользователя, плюс описание (frontend-tz, 14.2)
const TemplateEditorPage = () => {
  const templateId = Number(useParams().templateId)
  const navigate = useNavigate()
  const template = useAdminTemplate(templateId)
  const remove = useDeleteTemplate()
  const { actions, arrange, adding } = useTemplateActions(templateId)

  return (
    <Screen
      header={
        <SoftTopBar
          sticky
          backTo={BACK}
          title={template.data?.name ?? 'Шаблон'}
          subtitle={
            template.data
              ? `шаблон, ${pluralize(template.data.complexes.length, ['тренировка', 'тренировки', 'тренировок'])}`
              : 'шаблон'
          }
          action={
            <SoftLink
              to={BACK}
              variant='tonal'
              size='sm'
            >
              Готово
            </SoftLink>
          }
        />
      }
      className='gap-6 pt-4'
    >
      <QueryScreen query={template}>
        {t => (
          <>
            <Rise className='px-gutter flex flex-col gap-4'>
              <TemplatePublishTile template={t} />
              <TemplateMetaForm template={t} />
            </Rise>

            <ProgramComplexList
              complexes={arrange(t)}
              actions={actions}
              adding={adding}
              complexTo={complexId => buildPath(ROUTES.ADMIN_TEMPLATE_COMPLEX, { templateId: t.id, complexId })}
            />

            <Rise className='px-gutter'>
              <ConfirmAction
                trigger={
                  <SoftButton
                    variant='danger'
                    className='w-full'
                  />
                }
                title='Удалить шаблон?'
                description='Удалить можно только шаблон, который ещё никто не взял. Взятый — сними с публикации.'
                confirmLabel='Удалить'
                onConfirm={() => remove.mutateAsync(t.id).then(() => navigate(BACK, { replace: true }))}
              >
                <Trash2Icon aria-hidden />
                Удалить шаблон
              </ConfirmAction>
            </Rise>
          </>
        )}
      </QueryScreen>
    </Screen>
  )
}

export default TemplateEditorPage
