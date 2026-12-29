import type { ReactNode } from 'react'

import { haptic, openExternalLink } from '@/shared/miniapp'

export const ProfileLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <a
    href={href}
    target='_blank'
    rel='noopener noreferrer'
    className='underline underline-offset-2'
    onClick={event => {
      haptic.tap()
      if (openExternalLink(href)) event.preventDefault()
    }}
  >
    {children}
  </a>
)
