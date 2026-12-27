import { useParams } from 'react-router'

import { useModerationRequest } from '@sportbot/api/entities/admin'
import { ROUTES } from '@/shared/config/paths'
import { formatDate } from '@/shared/lib/format'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen } from '@/shared/ui/kit/Screen'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'

import { RequestForm } from './components/RequestForm'

const BACK = `${ROUTES.ADMIN}?tab=moderation`

// Карточка заявки на модерацию и четыре исхода (frontend-tz, 14.3)
const ModerationRequestPage = () => {
  const requestId = Number(useParams().requestId)
  const request = useModerationRequest(requestId)

  return (
    <Screen
      header={
        <SoftTopBar
          sticky
          backTo={BACK}
          title='Заявка'
          subtitle={
            request.data &&
            `от ${request.data.author ?? 'удалённого пользователя'}, ${formatDate(request.data.createdAt, 'd MMM')}`
          }
        />
      }
      className='gap-8 pt-4'
    >
      <QueryScreen query={request}>{r => <RequestForm request={r} />}</QueryScreen>
    </Screen>
  )
}

export default ModerationRequestPage
