import { useProfile } from '@sportbot/api/entities/profile'
import { useSportUser } from '@sportbot/api/entities/sport-user'

import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen } from '@/shared/ui/kit/Screen'

import { AccountCard } from './components/AccountCard'
import { AdminTicket } from './components/AdminTicket'
import { DeveloperTicket } from './components/DeveloperTicket'
import { SectionButtons } from './components/SectionButtons'

// Профиль (frontend-tz, 13): карта участника и кнопки разделов, пункты — на экранах разделов
const MePage = () => {
  const profile = useProfile()
  const me = useSportUser()

  return (
    <Screen className='gap-10'>
      <QueryScreen query={profile}>
        {p => (
          <>
            <AccountCard profile={p} />
            {me.data?.isAdmin && <AdminTicket />}
            <SectionButtons profile={p} />
            <DeveloperTicket />
          </>
        )}
      </QueryScreen>
    </Screen>
  )
}

export default MePage
