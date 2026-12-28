import { SlidersHorizontalIcon } from 'lucide-react'

import { eatingStart, type FastingSettings, protocolLabel } from '@sportbot/api/entities/fasting'
import { TurnOffFasting } from '@/features/turn-off-fasting/TurnOffFasting'
import { ROUTES } from '@/shared/config/paths'
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup'
import { SoftSection } from '@/shared/ui/kit/SoftSection'

// Низ экрана голодания: вход в настройку словами, а не только значком в шапке, и выключение —
// с главной сюда попадают напрямую, и искать его в настройке никто не догадается
export const FastingSettingsSection = ({ settings }: { settings: FastingSettings }) => (
  <SoftSection title='Настройки'>
    <RowGroup>
      <Row
        icon={SlidersHorizontalIcon}
        title='Режим и напоминания'
        meta={`${protocolLabel(settings.fastMinutes)} · еда с ${eatingStart(settings.fastStart, settings.fastMinutes)} до ${settings.fastStart}`}
        to={ROUTES.FASTING_SETUP}
      />
    </RowGroup>
    <TurnOffFasting />
  </SoftSection>
)
