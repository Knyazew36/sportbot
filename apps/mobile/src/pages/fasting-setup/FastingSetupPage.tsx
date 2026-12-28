import { ROUTES } from '@/shared/config/routes';
import { useFasting } from '@/shared/local/entities/fasting';
import { SoftQueryScreen } from '@/shared/ui/kit/SoftQueryScreen';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

import { SetupBoard } from './components/SetupBoard';

// Настройка интервального голодания: режим и окно на круге суток, напоминания, правило серии
const FastingSetupPage = () => {
  const fasting = useFasting();

  return (
    <SoftQueryScreen
      query={fasting}
      fullscreen
      header={<SoftTopBar backTo={ROUTES.TODAY} title="Интервальное голодание" />}
    >
      {(data) => <SetupBoard settings={data.settings} />}
    </SoftQueryScreen>
  );
};

export default FastingSetupPage;
