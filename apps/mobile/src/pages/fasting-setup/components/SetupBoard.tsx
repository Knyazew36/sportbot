import { View } from 'react-native';
import { Check } from 'lucide-react-native';

import type { FastingSettings } from '@sportbot/api/entities/fasting';

import { TurnOffFasting } from '@/features/turn-off-fasting/TurnOffFasting';
import { routeHref, ROUTES } from '@/shared/config/routes';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { Screen } from '@/shared/ui/kit/Screen';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';
import { SoftTopBar } from '@/shared/ui/kit/SoftTopBar';

import { useFastingSetupFlow } from '../model/use-fasting-setup-flow';
import { SetupForm } from './SetupForm';

// Экран настройки с данными: форма, сохранение в липком низу и выключение для уже включённого режима
export const SetupBoard = ({ settings }: { settings: FastingSettings }) => {
  const flow = useFastingSetupFlow(settings);

  return (
    <Screen
      fullscreen
      header={
        <SoftTopBar
          // До первого включения экрана голодания ещё нет — возвращаемся на главную
          backTo={settings.enabled ? routeHref(ROUTES.FASTING) : ROUTES.TODAY}
          title="Интервальное голодание"
        />
      }
      footer={
        <SoftStickyFooter>
          <KeyButton tone="fast" icon={Check} disabled={flow.pending} onPress={() => void flow.submit()}>
            {settings.enabled ? 'Сохранить' : 'Включить'}
          </KeyButton>
        </SoftStickyFooter>
      }
      className="gap-8 pt-3"
    >
      <SetupForm settings={settings} flow={flow} />
      {settings.enabled ? (
        <View className="px-gutter">
          <TurnOffFasting />
        </View>
      ) : null}
    </Screen>
  );
};
