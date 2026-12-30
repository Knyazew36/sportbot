import { SlidersHorizontal } from 'lucide-react-native';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { useFasting } from '@/shared/local/entities/fasting';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftLink } from '@/shared/ui/kit/SoftButton';
import { SoftQueryState } from '@/shared/ui/kit/SoftQueryState';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

import { FastingBoard } from './components/FastingBoard';

// Интервальное голодание: что сейчас, неделя, итоги и история. Режим и окно настраиваются на своём экране
const FastingPage = () => {
  const fasting = useFasting();

  return (
    <Screen
      refreshable
      fullscreen
      header={
        <SoftTopBar
          backTo={ROUTES.TODAY}
          title="Интервальное голодание"
          action={
            fasting.data?.settings.enabled ? (
              <SoftLink
                to={routeHref(ROUTES.FASTING_SETUP)}
                variant="tonal"
                size="icon"
                icon={SlidersHorizontal}
                accessibilityLabel="Настроить режим"
              />
            ) : null
          }
        />
      }
      className="gap-6 pt-3"
    >
      <SoftQueryState query={fasting}>{(data) => <FastingBoard data={data} />}</SoftQueryState>
    </Screen>
  );
};

export default FastingPage;
