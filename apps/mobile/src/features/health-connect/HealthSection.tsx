import { View } from 'react-native';

import { Button } from '@/shared/ui/kit/Button';
import { ScreenSection } from '@/shared/ui/kit/ScreenSection';
import { SettingRow } from '@/shared/ui/kit/SettingRow';
import { Switch } from '@/shared/ui/kit/Switch';
import { Text } from '@/shared/ui/kit/Typography';

import { installHealthConnect } from './health-connect';
import { useHealthConnection, useHealthStatus } from './use-health-connection';

export const HealthSection = () => {
  const status = useHealthStatus();
  const { enabled, connect, disconnect } = useHealthConnection();

  return (
    <ScreenSection className="gap-4">
      {status.data === 'update' && (
        <View className="gap-2">
          <Text size="sm" tone="soft">
            Нужно приложение Health Connect: поставьте или обновите его.
          </Text>
          <Button variant="outline" onPress={() => void installHealthConnect()}>
            Открыть Google Play
          </Button>
        </View>
      )}
      {status.data === 'unavailable' && (
        <Text size="sm" tone="soft">
          На этом телефоне нет Health Connect — пульс с часов прочитать нечем.
        </Text>
      )}
      {status.data === 'available' && (
        <>
          <SettingRow title="Пульс и калории с часов" hint="Через Health Connect" className="border-t-[1.5px]">
            <Switch
              accessibilityLabel="Пульс и калории с часов"
              value={enabled}
              disabled={connect.isPending || disconnect.isPending}
              onValueChange={(on) => (on ? connect.mutate() : disconnect.mutate())}
            />
          </SettingRow>
          <Text size="sm" tone="soft">
            В Samsung Health включите: Настройки → Health Connect → разрешить передачу пульса и тренировок. Пульс
            появится в итоге тренировки, когда часы передадут его на телефон.
          </Text>
        </>
      )}
    </ScreenSection>
  );
};
