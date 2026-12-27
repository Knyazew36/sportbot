import { View } from 'react-native';

import { MediaTile } from '@/shared/ui/kit/MediaTile';
import { Text } from '@/shared/ui/kit/Typography';

type SoftPhotoPairProps = {
  start: string | null;
  /** Финишное положение; нет — одна крупная картинка */
  end: string | null;
  alt: string;
};

// Старт и финиш рядом, чтобы движение читалось без видео — PhotoPair фронта.
// Галереи на весь экран в мобилке пока нет, поэтому картинки не нажимаются
export const SoftPhotoPair = ({ start, end, alt }: SoftPhotoPairProps) => {
  if (!end) return <MediaTile size="cover" src={start} alt={alt} />;
  return (
    <View className="flex-row gap-2">
      {[
        { src: start, label: 'Старт' },
        { src: end, label: 'Финиш' },
      ].map((slot) => (
        <View key={slot.label} className="flex-1 gap-1.5">
          <MediaTile size="cover" src={slot.src} alt={`${alt}: ${slot.label.toLowerCase()}`} />
          <Text size="xs" className="text-sb-ink/55 px-1">
            {slot.label}
          </Text>
        </View>
      ))}
    </View>
  );
};
