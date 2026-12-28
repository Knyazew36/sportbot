import { TimerIcon } from 'lucide-react'

import { eatingStart, protocolLabel, useFasting } from '@sportbot/api/entities/fasting'
import { ROUTES } from '@/shared/config/paths'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftSection } from '@/shared/ui/kit/SoftSection'

// Вход в интервальное голодание (профиль, низ «Программ»): режим виден строкой, настройка и расписание на своих экранах
export const FastingEntry = ({ title }: { title?: string }) => {
  const settings = useFasting().data?.settings

  return (
    <SoftSection
      title={title}
      className='sb-fast-scope'
    >
      <RowGroup>
        <Row
          icon={TimerIcon}
          tone={settings?.enabled ? 'accent' : 'default'}
          title={settings?.enabled ? `Режим ${protocolLabel(settings.fastMinutes)}` : 'Выключено'}
          meta={
            settings?.enabled
              ? `еда с ${eatingStart(settings.fastStart, settings.fastMinutes)} до ${settings.fastStart}`
              : 'Окно еды по часам, напоминания и серия'
          }
          to={settings?.enabled ? ROUTES.FASTING : ROUTES.FASTING_SETUP}
        />
      </RowGroup>
    </SoftSection>
  )
}
