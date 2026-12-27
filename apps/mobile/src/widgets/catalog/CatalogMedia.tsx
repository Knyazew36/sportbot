import { View } from 'react-native';

import { MediaTile } from '@/shared/ui/kit/MediaTile';
import { Text } from '@/shared/ui/kit/Typography';

type CatalogMediaProps = {
  start: string | null;
  /** Финишное положение; нет — одна крупная картинка */
  end: string | null;
  alt: string;
};

const EMPTY_LABEL = 'картинку добавит админ';

// Картинка записи справочника: старт и финиш рядом, чтобы движение читалось без видео
export const CatalogMedia = ({ start, end, alt }: CatalogMediaProps) => {
  if (!end) return <MediaTile src={start} alt={alt} size="cover" emptyLabel={EMPTY_LABEL} />;
  return (
    <View className="flex-row gap-2">
      {[
        { src: start, label: 'Старт' },
        { src: end, label: 'Финиш' },
      ].map((slot) => (
        <View key={slot.label} className="min-w-0 flex-1 gap-1.5">
          <MediaTile src={slot.src} alt={`${alt}: ${slot.label.toLowerCase()}`} size="cover" emptyLabel={EMPTY_LABEL} />
          <Text size="xs" className="px-1 text-sb-ink/55">
            {slot.label}
          </Text>
        </View>
      ))}
    </View>
  );
};
