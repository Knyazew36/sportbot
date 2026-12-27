import { BellOffIcon } from 'lucide-react'

import { useAllowWriteAccess } from '@sportbot/api/entities/sport-user'
import { env } from '@/env'
import { canRequestWriteAccess, requestWriteAccess } from '@/shared/miniapp'
import { Banner } from '@/shared/ui/kit/Banner'

// Мессенджер не разрешает боту писать (frontend-tz, 5.2): по нажатию — штатный запрос,
// где его нет — подсказка написать боту /start
export const PermissionBanner = () => {
  const allow = useAllowWriteAccess()

  const onClick = async () => {
    if (await requestWriteAccess()) allow.mutate()
  }

  const native = canRequestWriteAccess()

  return (
    <Banner
      icon={BellOffIcon}
      className='mx-gutter mt-3'
      action={
        native
          ? { label: 'Разрешить', onClick: () => void onClick(), disabled: allow.isPending }
          : { label: 'К боту', href: env.BOT_URL }
      }
    >
      Бот не сможет задавать вопросы и напоминать{native ? '' : ' — напиши боту /start'}
    </Banner>
  )
}
