import { router } from 'expo-router'
import { pluralize } from '@front-cmdt/utils/pluralize'

import { useLocalTemplates, useTakeLocalTemplate } from '@/shared/local/entities/program'

import { BlankProgramButton } from '@/features/create-program/BlankProgramButton'
import { routeHref, ROUTES } from '@/shared/config/routes'
import { PROGRAM_FORMS } from '@/shared/lib/plural-forms'
import { Screen } from '@/shared/ui/kit/Screen'
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'

import { LocalTemplateCard } from './components/LocalTemplateCard'

// Каталог гостя: только шаблоны, они лежат в телефоне. Программы пользователей живут на сервере
const GuestTemplatesPage = () => {
  const templates = useLocalTemplates()
  const take = useTakeLocalTemplate()

  return (
    <Screen
      refreshable
      fullscreen
      header={
        <SoftTopBar
          backTo={ROUTES.PROGRAMS}
          title='Готовые программы'
          subtitle={templates.data ? pluralize(templates.data.length, PROGRAM_FORMS) : undefined}
        />
      }
      className='gap-3 pt-4'
    >
      <SoftQueryState
        query={templates}
        isEmpty={(list) => !list.length}
        empty={{ title: 'Шаблонов пока нет', description: 'Собери программу с нуля.', action: <BlankProgramButton /> }}
      >
        {(list) =>
          list.map((template) => (
            <LocalTemplateCard
              key={template.id}
              template={template}
              pending={take.isPending && take.variables === template.id}
              disabled={take.isPending}
              onTake={() =>
                take.mutate(template.id, {
                  onSuccess: (programId) => router.push(routeHref(ROUTES.PROGRAM, { programId })),
                })
              }
            />
          ))
        }
      </SoftQueryState>
    </Screen>
  )
}

export default GuestTemplatesPage
