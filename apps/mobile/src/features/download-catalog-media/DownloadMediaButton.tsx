import { ImageDown, X } from 'lucide-react-native';

import { useLocalDb } from '@/shared/db';
import { Button } from '@/shared/ui/kit/Button';

import { useHasMissingMedia } from './useHasMissingMedia';
import { useOfflineMedia } from './useOfflineMedia';

type InnerProps = { db: NonNullable<ReturnType<typeof useLocalDb>> };

const Inner = ({ db }: InnerProps) => {
  const { progress, start, cancel } = useOfflineMedia(db);
  const missing = useHasMissingMedia(db);

  if (progress) {
    return (
      <Button variant="outline" size="sm" contentClassName="min-h-11 px-2.5" icon={X} onPress={cancel}>
        {`${progress.done}/${progress.total}`}
      </Button>
    );
  }
  if (!missing) return null;
  return (
    <Button
      variant="outline"
      size="icon"
      contentClassName="size-11"
      icon={ImageDown}
      accessibilityLabel="Скачать картинки справочника"
      onPress={start}
    />
  );
};

// Кнопка «Скачать» в шапке справочника: картинки упражнений и растяжек для зала без сети.
// Всё уже скачано или локальная база не открылась — кнопки нет.
export const DownloadMediaButton = () => {
  const db = useLocalDb();
  return db ? <Inner db={db} /> : null;
};
