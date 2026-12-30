import { useState } from 'react';
import { View } from 'react-native';

import { MediaTile } from '@/shared/ui/kit/MediaTile';
import { PhotoGallery } from '@/shared/ui/kit/PhotoGallery';
import { Text } from '@/shared/ui/kit/Typography';

type CatalogMediaProps = {
  start: string | null;
  /** Финишное положение; нет — одна крупная картинка */
  end: string | null;
  alt: string;
};

const EMPTY_LABEL = 'картинку добавит админ';

// Картинка записи справочника: старт и финиш рядом, чтобы движение читалось без видео. Нажатие — на весь экран
export const CatalogMedia = ({ start, end, alt }: CatalogMediaProps) => {
  const [index, setIndex] = useState<number | null>(null);
  const slots = end
    ? [
        { src: start, label: 'Старт' },
        { src: end, label: 'Финиш' },
      ]
    : [{ src: start, label: undefined }];
  const photos = slots.flatMap((slot) => (slot.src ? [{ src: slot.src, label: slot.label }] : []));
  const open = (src: string | null) => () => setIndex(photos.findIndex((photo) => photo.src === src));

  return (
    <>
      <View className="flex-row gap-2">
        {slots.map((slot) => (
          <View key={slot.label ?? 'single'} className="min-w-0 flex-1 gap-1.5">
            <MediaTile
              src={slot.src}
              alt={slot.label ? `${alt}: ${slot.label.toLowerCase()}` : alt}
              size="cover"
              emptyLabel={EMPTY_LABEL}
              onPress={open(slot.src)}
            />
            {slot.label ? (
              <Text size="xs" className="px-1 text-sb-ink/55">
                {slot.label}
              </Text>
            ) : null}
          </View>
        ))}
      </View>
      <PhotoGallery photos={photos} index={index} onClose={() => setIndex(null)} alt={alt} />
    </>
  );
};
