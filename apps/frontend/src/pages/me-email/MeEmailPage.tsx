import { useNavigate } from 'react-router'

import { useLinkState } from '@sportbot/api/entities/link'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen } from '@/shared/ui/kit/Screen'
import { TopBar } from '@/shared/ui/kit/ScreenHeader'

import { EmailContent } from './components/EmailContent'
import { BACK } from './lib/back'
import { cancelLinkDraft } from './lib/link-draft'
import { useEmailMode } from './model/use-email-mode'

// Почта как способ входа: не привязана — адрес и код, привязана — отвязка
const MeEmailPage = () => {
  const navigate = useNavigate()
  const state = useLinkState()
  const { mode, pending } = useEmailMode(state)

  return (
    <Screen
      header={
        <TopBar
          back={BACK}
          onBack={cancelLinkDraft}
          title='Почта'
        />
      }
    >
      {mode && state.data ? (
        <EmailContent
          mode={mode}
          canUnlink={state.data.canUnlink.email}
          onDone={() => void navigate(BACK, { replace: true })}
        />
      ) : (
        <QueryScreen query={pending}>{() => null}</QueryScreen>
      )}
    </Screen>
  )
}

export default MeEmailPage
