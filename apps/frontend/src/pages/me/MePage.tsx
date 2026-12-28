import { useProfile } from '@sportbot/api/entities/profile'
import { useSportUser } from '@sportbot/api/entities/sport-user'

import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen } from '@/shared/ui/kit/Screen'

import { AccountCard } from './components/AccountCard'
import { AdminTile } from './components/AdminTile'
import { Creators } from './components/Creators'
import { MeSkeleton } from './components/MeSkeleton'
import { SectionList } from './components/SectionList'

// Профиль (frontend-tz, 13): кто ты и список разделов, пункты — на экранах разделов
const MePage = () => {
  const profile = useProfile()
  const me = useSportUser()

  return (
    <Screen className='px-gutter gap-3 pt-4'>
      <QueryScreen
        query={profile}
        loading={<MeSkeleton />}
        className=''
      >
        {p => (
          <>
            <AccountCard profile={p} />
            {me.data?.isAdmin && <AdminTile />}
            <SectionList profile={p} />
            <Creators />
          </>
        )}
      </QueryScreen>
    </Screen>
  )
}

export default MePage
