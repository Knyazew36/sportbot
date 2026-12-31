import { useState } from 'react';
import { View } from 'react-native';

import { MediaTile } from '@/shared/ui/kit/MediaTile';
import { PhotoGallery } from '@/shared/ui/kit/PhotoGallery';
import { Text } from '@/shared/ui/kit/Typography';

type SoftPhotoPairProps = {
  start: string | null;
  /** Финишное положение; нет — одна крупная картинка */
  end: string | null;
  alt: string;
};

// Старт и финиш рядом, чтобы движение читалось без видео — PhotoPair фронта.
// Тап открывает галерею на весь экран
export const SoftPhotoPair = ({ start, end, alt }: SoftPhotoPairProps) => {
  const [open, setOpen] = useState<number | null>(null);
  const slots = end
    ? [
        { src: start, label: 'Старт' },
        { src: end, label: 'Финиш' },
      ]
    : [{ src: start, label: undefined }];
  // Заглушку без картинки в галерею не берём
  const photos = slots.flatMap((s) => (s.src ? [{ src: s.src, label: s.label }] : []));

  const image = (slot: { src: string | null; label?: string }) => (
    <MediaTile
      src={slot.src}
      alt={slot.label ? `${alt}: ${slot.label.toLowerCase()}` : alt}
      size="cover"
      accessibilityLabel="Открыть фото"
      onPress={() => setOpen(photos.findIndex((p) => p.src === slot.src))}
    />
  );

  return (
    <>
      {end ? (
        <View className="flex-row gap-2">
          {slots.map((slot) => (
            <View key={slot.label} className="min-w-0 flex-1 gap-1.5">
              {image(slot)}
              <Text size="xs" className="text-sb-ink/55 px-1">
                {slot.label}
              </Text>
            </View>
          ))}
        </View>
      ) : (
        image({ src: start })
      )}
      <PhotoGallery photos={photos} index={open} onClose={() => setOpen(null)} alt={alt} />
    </>
  );
};
