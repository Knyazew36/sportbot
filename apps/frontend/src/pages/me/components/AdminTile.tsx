import { useAdminCounters } from '@sportbot/api/entities/admin'
import { ShieldIcon } from 'lucide-react'

import { ROUTES } from '@/shared/config/paths'
import { NavTile } from '@/shared/ui/kit/NavTile'

// Вход в админку под карточкой: рендерится только администратору
export const AdminTile = () => {
  const counters = useAdminCounters()
  const pending =
    (counters.data?.requests ?? 0) + (counters.data?.complaints ?? 0) + (counters.data?.programReviews ?? 0)

  return (
    <NavTile
      layout='row'
      to={ROUTES.ADMIN}
      icon={ShieldIcon}
      title='Админка'
      summary={pending ? `ждут: ${pending}` : 'пользователи, модерация, справочник'}
      badge={pending}
    />
  )
}
