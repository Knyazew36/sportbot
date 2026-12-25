import { useAdminCounters } from '@sportbot/api/entities/admin'
import { ShieldIcon } from 'lucide-react'

import { ROUTES } from '@/shared/config/paths'
import { Rise } from '@/shared/ui/kit/Reveal'

import { SectionTicket } from './SectionTicket'

// Вход в админку под картой участника: рендерится только администратору
export const AdminTicket = () => {
  const counters = useAdminCounters()
  const pending =
    (counters.data?.requests ?? 0) + (counters.data?.complaints ?? 0) + (counters.data?.programReviews ?? 0)

  return (
    <Rise className='px-gutter'>
      <SectionTicket
        to={ROUTES.ADMIN}
        icon={ShieldIcon}
        title='Админка'
        meta={pending ? `ждут: ${pending}` : 'пользователи, модерация, справочник'}
        marked={pending > 0}
      />
    </Rise>
  )
}
