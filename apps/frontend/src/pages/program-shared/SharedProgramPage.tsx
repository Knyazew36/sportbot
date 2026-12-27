import { useNavigate, useParams } from 'react-router'

import { useSharedProgram, useTakeSharedProgram } from '@sportbot/api/entities/program'
import { getApiErrorStatus } from '@/shared/api'
import { buildPath, ROUTES } from '@/shared/config/paths'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen } from '@/shared/ui/kit/Screen'
import { SoftEmpty } from '@/shared/ui/kit/SoftEmpty'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'

import { ProgramDetails } from '@/widgets/program-details/ProgramDetails'
import { TakeFooter } from '@/widgets/program-details/TakeFooter'

// Программа по ссылке «Поделиться»: открыть и взять себе может любой пользователь бота, не только друг
const SharedProgramPage = () => {
  const token = useParams().token ?? ''
  const program = useSharedProgram(token)
  const take = useTakeSharedProgram()
  const navigate = useNavigate()

  if (getApiErrorStatus(program.error) === 404)
    return (
      <SoftEmpty
        title='Ссылка устарела'
        description='Эту программу удалили.'
        className='mt-10'
      />
    )

  return (
    <Screen
      header={
        <SoftTopBar
          backTo={ROUTES.PROGRAMS}
          title='Поделились программой'
          sticky
        />
      }
      footer={
        program.data && (
          <TakeFooter
            program={program.data}
            pending={take.isPending}
            onTake={() =>
              take.mutate(token, {
                onSuccess: copy => navigate(buildPath(ROUTES.PROGRAM, { programId: copy.id })),
              })
            }
          />
        )
      }
      className='gap-6 pt-4'
    >
      <QueryScreen query={program}>
        {p => (
          <ProgramDetails
            program={p}
            shareToken={token}
          />
        )}
      </QueryScreen>
    </Screen>
  )
}

export default SharedProgramPage
