import type { EmailMode } from '../model/use-email-mode'
import { LinkEmail } from './LinkEmail'
import { UnlinkEmail } from './UnlinkEmail'

type EmailContentProps = { mode: EmailMode; canUnlink: boolean; onDone: () => void }

export const EmailContent = ({ mode, canUnlink, onDone }: EmailContentProps) =>
  mode.kind === 'unlink' ? (
    <UnlinkEmail
      email={mode.email}
      canUnlink={canUnlink}
      onDone={onDone}
    />
  ) : (
    <LinkEmail
      needsPassword={mode.needsPassword}
      onDone={onDone}
    />
  )
