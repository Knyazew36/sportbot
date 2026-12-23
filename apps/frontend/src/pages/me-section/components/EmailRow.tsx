import { MailIcon } from 'lucide-react'

import type { LinkState } from '@sportbot/api/entities/link'
import { ROUTES } from '@/shared/config/paths'
import { ButtonLink } from '@/shared/ui/kit/ButtonLink'
import { ListRow } from '@/shared/ui/kit/ListRow'

import { OnlyMethodNote } from './OnlyMethodNote'

// Почта как способ входа: привязка и отвязка — на своём экране
export const EmailRow = ({ state }: { state: LinkState }) => {
  const email = state.email?.verified ? state.email : null

  return (
    <ListRow
      title='Почта'
      meta={email ? <span className='break-all'>{email.address}</span> : 'не привязана'}
      trail={
        !email ? (
          <ButtonLink
            to={ROUTES.ME_EMAIL}
            variant='outline'
            size='xs'
          >
            <MailIcon />
            Привязать
          </ButtonLink>
        ) : state.canUnlink.email ? (
          <ButtonLink
            to={ROUTES.ME_EMAIL}
            variant='outline'
            size='xs'
          >
            Отвязать
          </ButtonLink>
        ) : (
          <OnlyMethodNote />
        )
      }
    />
  )
}
