import { Timer } from 'lucide-react-native';

import { eatingStart, protocolLabel } from '@sportbot/api/entities/fasting';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { useFasting } from '@/shared/local/entities/fasting';
import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftSection } from '@/shared/ui/kit/SoftSection';

// Вход в интервальное голодание (профиль, низ «Программ»): режим виден строкой, настройка и расписание на своих экранах
export const FastingEntry = ({ title }: { title?: string }) => {
  const settings = useFasting().data?.settings;

  return (
    <SoftSection title={title}>
      <RowGroup>
        {settings?.enabled ? (
          <Row
            icon={Timer}
            tone="fast"
            title={`Режим ${protocolLabel(settings.fastMinutes)}`}
            meta={`еда с ${eatingStart(settings.fastStart, settings.fastMinutes)} до ${settings.fastStart}`}
            to={routeHref(ROUTES.FASTING)}
          />
        ) : (
          <Row
            icon={Timer}
            title="Выключено"
            meta="Окно еды по часам, напоминания и серия"
            to={routeHref(ROUTES.FASTING_SETUP)}
          />
        )}
      </RowGroup>
    </SoftSection>
  );
};
