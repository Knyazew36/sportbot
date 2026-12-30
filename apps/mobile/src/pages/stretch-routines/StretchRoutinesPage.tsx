import { router } from 'expo-router';
import { View } from 'react-native';
import { pluralize } from '@front-cmdt/utils/pluralize';

import { toAssetUrl } from '@/shared/api';
import { routeHref, ROUTES } from '@/shared/config/routes';
import { STRETCH_FORMS } from '@/shared/lib/plural-forms';
import { useStretchRoutines } from '@/shared/local/entities/stretch-routine';
import { RowGroup } from '@/shared/ui/kit/RowGroup';
import { Screen } from '@/shared/ui/kit/Screen';
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle';
import { SoftQueryScreen } from '@/shared/ui/kit/SoftQueryScreen';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { CatalogRow } from '@/widgets/catalog/CatalogRow';

// Готовые комплексы: отдельное занятие растяжкой, без тренировки
const StretchRoutinesPage = () => {
  const routines = useStretchRoutines();
  const header = <SoftTopBar backTo={ROUTES.LIBRARY} />;
  return (
    <SoftQueryScreen query={routines} fullscreen header={header}>
      {(data) => (
        <Screen refreshable fullscreen header={header} className="gap-4 pt-2">
          <ScreenTitle title="Комплексы растяжек" />
          <View className="px-gutter">
            <RowGroup>
              {data.map((routine) => (
                <CatalogRow
                  key={routine.id}
                  name={routine.name}
                  imageUrl={toAssetUrl(routine.stretches[0]?.imageUrl) ?? null}
                  meta={`~${routine.minutes} мин, ${pluralize(routine.stretches.length, STRETCH_FORMS)}`}
                  onPress={() => router.push(routeHref(ROUTES.STRETCH_ROUTINE, { routineId: routine.id }))}
                />
              ))}
            </RowGroup>
          </View>
        </Screen>
      )}
    </SoftQueryScreen>
  );
};

export default StretchRoutinesPage;
