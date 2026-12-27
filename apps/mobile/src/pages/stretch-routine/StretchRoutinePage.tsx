import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { routeHref, ROUTES } from '@/shared/config/routes';
import { useStretchRoutine } from '@/shared/local/entities/stretch-routine';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Screen } from '@/shared/ui/kit/Screen';
import { ScreenTitle } from '@/shared/ui/kit/ScreenTitle';
import { SoftQueryScreen } from '@/shared/ui/kit/SoftQueryScreen';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';
import { StatTiles } from '@/shared/ui/kit/StatTiles';

import { RoutineStretches } from './components/RoutineStretches';

// Карточка комплекса: состав и старт занятия
const StretchRoutinePage = () => {
  const routineId = Number(useLocalSearchParams<{ routineId: string }>().routineId);
  const routine = useStretchRoutine(routineId);
  const header = <SoftTopBar backTo={ROUTES.STRETCH_ROUTINES} />;
  return (
    <SoftQueryScreen query={routine} fullscreen header={header}>
      {(data) => (
        <Screen
          fullscreen
          header={header}
          footer={
            <SoftStickyFooter>
              <KeyButton to={routeHref(ROUTES.STRETCH_ROUTINE_RUN, { routineId })}>Начать</KeyButton>
            </SoftStickyFooter>
          }
          className="gap-5 pt-2"
        >
          <ScreenTitle title={data.name} description={data.description} />
          <View className="px-gutter">
            <StatTiles
              items={[
                { label: 'минут', value: `~${data.minutes}` },
                { label: 'растяжек', value: data.stretches.length },
              ]}
            />
          </View>
          <RoutineStretches stretches={data.stretches} />
        </Screen>
      )}
    </SoftQueryScreen>
  );
};

export default StretchRoutinePage;
