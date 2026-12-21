import { useState } from 'react';
import { Share, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Copy, Send, Share2 } from 'lucide-react-native';

import { type StatsExportPeriod, useSendStatsExport, useStatsExport } from '@sportbot/api/entities/stats';

import { Button } from '@/shared/ui/kit/Button';
import { ScreenSection } from '@/shared/ui/kit/ScreenSection';
import { Segmented } from '@/shared/ui/kit/Segmented';
import { toast } from '@/shared/ui/kit/toast';
import { Text } from '@/shared/ui/kit/Typography';

import { EXPORT_PERIODS } from '../lib/export-periods';

// Выгрузка для нейросети — порт pages/me-section/components/DataExportSection.tsx фронта: история, итоги
// и блок плана одним текстом. Собирает сервер, поэтому нужна сеть. Вместо скачивания — системное «Поделиться»
export const DataExportSection = () => {
  const [period, setPeriod] = useState<StatsExportPeriod>('3m');
  const file = useStatsExport(period);
  const send = useSendStatsExport();
  const ready = file.data && !file.isFetching ? file.data : null;

  return (
    <ScreenSection className="gap-4">
      <Text size="sm" tone="soft">
        Тренировки с подходами и весами, прогресс, нагрузка по мышцам и текущий план. Отдай текст нейросети, попроси
        поправить план — и вставь её ответ в «Импорт плана» ниже.
      </Text>
      <Segmented options={EXPORT_PERIODS} value={period} onValueChange={setPeriod} stretch />
      <View className="gap-3">
        <Button
          size="lg"
          block
          icon={Copy}
          disabled={!ready}
          onPress={() => {
            if (!ready) return;
            void Clipboard.setStringAsync(ready.text).then(() => toast.success('Текст скопирован'));
          }}
        >
          {file.isError ? 'Не получилось собрать' : ready ? 'Скопировать текст' : 'Собираю…'}
        </Button>
        <Button
          variant="outline"
          block
          icon={Share2}
          disabled={!ready}
          onPress={() => ready && void Share.share({ title: ready.fileName, message: ready.text })}
        >
          Поделиться
        </Button>
        <Button variant="outline" block icon={Send} loading={send.isPending} onPress={() => send.mutate(period)}>
          В Telegram файлом
        </Button>
      </View>
    </ScreenSection>
  );
};
