import { useState } from 'react';
import { Share, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Copy, Send, Share2 } from 'lucide-react-native';

import { useAppSettings } from '@sportbot/api/entities/app-settings';
import { type StatsExportPeriod, useSendStatsExport, useStatsExport } from '@sportbot/api/entities/stats';

import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftSection } from '@/shared/ui/kit/SoftSection';
import { SoftTabs } from '@/shared/ui/kit/SoftTabs';
import { Tile } from '@/shared/ui/kit/Tile';
import { toast } from '@/shared/ui/kit/toast';
import { Text } from '@/shared/ui/kit/Typography';

import { EXPORT_PERIODS } from '../lib/export-periods';

// Выгрузка для нейросети — порт pages/me-section/components/DataExportSection.tsx фронта: история, итоги
// и блок плана одним текстом. Собирает сервер, поэтому нужна сеть. Вместо скачивания — системное «Поделиться»
export const DataExportSection = ({ title }: { title?: string }) => {
  const [period, setPeriod] = useState<StatsExportPeriod>('3m');
  const file = useStatsExport(period);
  const send = useSendStatsExport();
  const showTelegram = useAppSettings().data?.showTelegram ?? false;
  const ready = file.data && !file.isFetching ? file.data : null;

  return (
    <SoftSection title={title}>
      <Tile className="gap-4">
        <Text size="sm" className="text-sb-ink/70">
          Тренировки с подходами и весами, прогресс, нагрузка по мышцам и текущий план. Отдай текст нейросети, попроси
          поправить план — и вставь её ответ в «Импорт плана» ниже.
        </Text>
        <SoftTabs ariaLabel="Период выгрузки" options={EXPORT_PERIODS} value={period} onValueChange={setPeriod} stretch />
        <KeyButton
          icon={Copy}
          disabled={!ready}
          onPress={() => {
            if (!ready) return;
            void Clipboard.setStringAsync(ready.text).then(() => toast.success('Текст скопирован'));
          }}
        >
          {file.isError ? 'Не получилось собрать' : ready ? 'Скопировать текст' : 'Собираю…'}
        </KeyButton>
        <View className="gap-2">
          <SoftButton
            variant="tonal"
            icon={Share2}
            disabled={!ready}
            onPress={() => ready && void Share.share({ title: ready.fileName, message: ready.text })}
          >
            Поделиться
          </SoftButton>
          {showTelegram ? (
            <SoftButton variant="tonal" icon={Send} loading={send.isPending} onPress={() => send.mutate(period)}>
              В Telegram файлом
            </SoftButton>
          ) : null}
        </View>
      </Tile>
    </SoftSection>
  );
};
