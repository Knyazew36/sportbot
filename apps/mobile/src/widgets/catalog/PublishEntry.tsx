import { Send } from 'lucide-react-native';

import { type CatalogKind, usePublishEntry } from '@sportbot/api/entities/catalog';

import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { Tile } from '@/shared/ui/kit/Tile';
import { Text } from '@/shared/ui/kit/Typography';

type PublishEntryProps = {
  kind: CatalogKind;
  entry: { id: number; mine: boolean; pendingReview: boolean; canPublish: boolean };
};

// Своя личная запись попадает в общий справочник только по явной кнопке и после проверки — порт PublishEntry.tsx
export const PublishEntry = ({ kind, entry }: PublishEntryProps) => {
  const publish = usePublishEntry();

  if (!entry.mine) return null;
  if (entry.pendingReview)
    return (
      <Text size="sm" className="px-1 text-sb-ink/55">
        На проверке у администратора — бот напишет исход.
      </Text>
    );
  if (!entry.canPublish) return null;
  return (
    <Tile tone="accent" className="items-start gap-3">
      <Text size="sm">Видна только тебе. Опубликуй — после проверки появится в общем справочнике.</Text>
      <SoftButton
        variant="primary"
        size="sm"
        icon={Send}
        className="min-h-11"
        loading={publish.isPending}
        onPress={() => publish.mutate({ kind, id: entry.id })}
      >
        Опубликовать
      </SoftButton>
    </Tile>
  );
};
