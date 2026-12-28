import { SlidersHorizontal } from 'lucide-react-native';

import { eatingStart, type FastingSettings, protocolLabel } from '@sportbot/api/entities/fasting';

import { TurnOffFasting } from '@/features/turn-off-fasting/TurnOffFasting';
import { routeHref, ROUTES } from '@/shared/config/routes';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftSection } from '@/shared/ui/kit/SoftSection';

// Низ экрана голодания: вход в настройку словами, а не только значком в шапке, и выключение —
// с главной сюда попадают напрямую, и искать его в настройке никто не догадается
export const FastingSettingsSection = ({ settings }: { settings: FastingSettings }) => (
  <SoftSection title="Настройки">
    <RowGroup>
      <Row
        icon={SlidersHorizontal}
        title="Режим и напоминания"
        meta={`${protocolLabel(settings.fastMinutes)} · еда с ${eatingStart(settings.fastStart, settings.fastMinutes)} до ${settings.fastStart}`}
        to={routeHref(ROUTES.FASTING_SETUP)}
      />
    </RowGroup>
    <TurnOffFasting />
  </SoftSection>
);
