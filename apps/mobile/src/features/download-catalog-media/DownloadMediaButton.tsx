import { View } from 'react-native';
import { ImageDown } from 'lucide-react-native';

import { useLocalDb } from '@/shared/db';
import { Banner } from '@/shared/ui/kit/Banner';

import { useHasMissingMedia } from './useHasMissingMedia';
import { useOfflineMedia } from './useOfflineMedia';

type InnerProps = { db: NonNullable<ReturnType<typeof useLocalDb>> };

const Inner = ({ db }: InnerProps) => {
  const { progress, start, cancel } = useOfflineMedia(db);
  const missing = useHasMissingMedia(db);

  if (!progress && !missing) return null;
  return (
    <View className="px-gutter">
      <Banner
        icon={ImageDown}
        action={progress ? { label: 'Отменить', onPress: cancel } : { label: 'Скачать', onPress: start }}
      >
        {progress ? `Скачиваю картинки: ${progress.done} из ${progress.total}` : 'Картинки справочника для зала без сети'}
      </Banner>
    </View>
  );
};

// Плашка «Скачать» над справочником: картинки упражнений и растяжек для зала без сети.
// Всё уже скачано или локальная база не открылась — плашки нет.
export const DownloadMediaButton = () => {
  const db = useLocalDb();
  return db ? <Inner db={db} /> : null;
};
