import { Navigate, useParams } from 'react-router'

import { useProfile } from '@sportbot/api/entities/profile'
import { useSportUser } from '@sportbot/api/entities/sport-user'
import { findMeSection } from '@/shared/config/me-sections'
import { ROUTES } from '@/shared/config/paths'
import { QueryScreen } from '@/shared/ui/kit/QueryScreen'
import { Screen } from '@/shared/ui/kit/Screen'
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar'

import { SECTION_ITEMS } from './sections'

// Экран раздела профиля: «Назад» и все пункты раздела подряд
const MeSectionPage = () => {
  const section = findMeSection(useParams().section)
  const items = section ? (SECTION_ITEMS[section.slug] ?? []) : []
  const profile = useProfile()
  const me = useSportUser()

  // Старая или выдуманная ссылка — в меню профиля, а не на 404
  if (!section || !items.length || (section.adminOnly && !me.isLoading && !me.data?.isAdmin))
    return (
      <Navigate
        to={ROUTES.ME}
        replace
      />
    )

  // Пункт один — его заголовок заменяет шапка экрана
  const titled = items.length > 1

  return (
    <Screen
      header={
        <SoftTopBar
          sticky
          backTo={ROUTES.ME}
          title={section.title}
        />
      }
      className='gap-8 pt-3'
    >
      <QueryScreen query={profile}>
        {p =>
          items.map(item => (
            <div key={item.title}>{item.render(p, titled ? item.title : undefined)}</div>
          ))
        }
      </QueryScreen>
    </Screen>
  )
}

export default MeSectionPage
