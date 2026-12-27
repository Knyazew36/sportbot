import { View } from 'react-native';
import { Download, HeartPulse } from 'lucide-react-native';

import { Row, RowGroup } from '@/shared/ui/kit/RowGroup';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { SoftSwitch } from '@/shared/ui/kit/SoftSwitch';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text } from '@/shared/ui/kit/Typography';

import { installHealthConnect } from './health-connect';
import { useHealthConnection, useHealthStatus } from './use-health-connection';

export const HealthSection = ({ title }: { title?: string }) => {
  const status = useHealthStatus();
  const { enabled, connect, disconnect } = useHealthConnection();
  const pending = connect.isPending || disconnect.isPending;
  const toggle = (on: boolean) => (on ? connect.mutate() : disconnect.mutate());

  return (
    <SoftSection title={title}>
      {status.data === 'update' && (
        <Tile className="gap-3">
          <Text size="sm" className="text-sb-ink/70">
            Нужно приложение Health Connect: поставьте или обновите его.
          </Text>
          <SoftButton variant="tonal" icon={Download} onPress={() => void installHealthConnect()}>
            Открыть Google Play
          </SoftButton>
        </Tile>
      )}
      {status.data === 'unavailable' && (
        <Tile>
          <Text size="sm" className="text-sb-ink/55">
            На этом телефоне нет Health Connect — пульс с часов прочитать нечем.
          </Text>
        </Tile>
      )}
      {status.data === 'available' && (
        <>
          <RowGroup>
            <Row
              icon={HeartPulse}
              title="Пульс и калории с часов"
              meta="Через Health Connect"
              onPress={pending ? undefined : () => toggle(!enabled)}
              trail={
                <SoftSwitch
                  accessibilityLabel="Пульс и калории с часов"
                  checked={enabled}
                  disabled={pending}
                  onCheckedChange={toggle}
                />
              }
            />
          </RowGroup>
          <View className="px-2">
            <Text size="xs" className="text-sb-ink/55">
              В Samsung Health включите: Настройки → Health Connect → разрешить передачу пульса и тренировок. Пульс
              появится в итоге тренировки, когда часы передадут его на телефон.
            </Text>
          </View>
        </>
      )}
    </SoftSection>
  );
};
