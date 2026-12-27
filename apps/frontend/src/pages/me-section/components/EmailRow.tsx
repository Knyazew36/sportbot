import { MailIcon } from 'lucide-react'

import type { LinkState } from '@sportbot/api/entities/link'
import { ROUTES } from '@/shared/config/paths'
import { Row } from '@/shared/ui/kit/RowGroup'
import { SoftLink } from '@/shared/ui/kit/SoftButton'

import { OnlyMethodNote } from './OnlyMethodNote'

// Почта как способ входа: привязка и отвязка — на своём экране
export const EmailRow = ({ state }: { state: LinkState }) => {
  const email = state.email?.verified ? state.email : null

  return (
    <Row
      icon={MailIcon}
      title='Почта'
      meta={email ? <span className='break-all'>{email.address}</span> : 'не привязана'}
      trail={
        !email ? (
          <SoftLink
            to={ROUTES.ME_EMAIL}
            variant='tonal'
            size='sm'
          >
            Привязать
          </SoftLink>
        ) : state.canUnlink.email ? (
          <SoftLink
            to={ROUTES.ME_EMAIL}
            variant='ghost'
            size='sm'
          >
            Отвязать
          </SoftLink>
        ) : (
          <OnlyMethodNote />
        )
      }
    />
  )
}
