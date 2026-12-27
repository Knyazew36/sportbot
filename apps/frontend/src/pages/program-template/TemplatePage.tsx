import { useNavigate, useParams, useSearchParams } from 'react-router'

import { type CatalogSource, SOURCE_PARAM, useTakeTemplate, useTemplates } from '@sportbot/api/entities/program'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen } from '@/shared/ui/kit/Screen'
import { SoftLink } from '@/shared/ui/kit/SoftButton'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'

import { ProgramDetails } from '@/widgets/program-details/ProgramDetails'
import { TakeFooter } from '@/widgets/program-details/TakeFooter'

// Шаблон или программа пользователя целиком: что за тренировки внутри, прежде чем брать себе (frontend-tz, 10.2).
// Отдельного запроса нет — каталог приходит списком с составом, таб берём из ссылки
const TemplatePage = () => {
  const templateId = Number(useParams().templateId)
  const [params] = useSearchParams()
  const source: CatalogSource = params.get(SOURCE_PARAM) === 'users' ? 'users' : 'templates'
  const users = source === 'users'
  const templates = useTemplates({ source })
  const take = useTakeTemplate()
  const navigate = useNavigate()
  const template = templates.data?.find(t => t.id === templateId)
  const back = users ? `${ROUTES.PROGRAM_TEMPLATES}?${SOURCE_PARAM}=users` : ROUTES.PROGRAM_TEMPLATES

  return (
    <Screen
      header={
        <SoftTopBar
          backTo={back}
          title={users ? 'Программа пользователя' : 'Шаблон'}
          sticky
        />
      }
      footer={
        template && (
          <TakeFooter
            program={template}
            pending={take.isPending}
            onTake={() =>
              take.mutate(template.id, {
                onSuccess: copy => navigate(buildPath(ROUTES.PROGRAM, { programId: copy.id })),
              })
            }
          />
        )
      }
      className='gap-6 pt-4'
    >
      <QueryScreen
        query={templates}
        isEmpty={list => !list.some(t => t.id === templateId)}
        empty={{
          title: users ? 'Программа не найдена' : 'Шаблон не найден',
          description: 'Возможно, его убрали из каталога.',
          action: <SoftLink to={back}>В каталог</SoftLink>,
        }}
      >
        {list => <ProgramDetails program={list.find(x => x.id === templateId)!} />}
      </QueryScreen>
    </Screen>
  )
}

export default TemplatePage
