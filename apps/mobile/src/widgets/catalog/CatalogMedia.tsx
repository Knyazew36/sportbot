import { View } from 'react-native'

import { useState } from 'react'

import { MediaTile } from '@/shared/ui/kit/MediaTile'
import { PhotoGallery } from '@/shared/ui/kit/PhotoGallery'
import { Text } from '@/shared/ui/kit/Typography'

type CatalogMediaProps = {
  start: string | null
  /** Финишное положение; нет — одна крупная картинка */
  end: string | null
  alt: string
}

const EMPTY_LABEL = 'картинку добавит админ'

// Картинка записи справочника: старт и финиш рядом, чтобы движение читалось без видео.
// Тап открывает галерею на весь экран
export const CatalogMedia = ({ start, end, alt }: CatalogMediaProps) => {
  const [open, setOpen] = useState<number | null>(null)
  const slots = end
    ? [
        { src: start, label: 'Старт' },
        { src: end, label: 'Финиш' },
      ]
    : [{ src: start, label: undefined }]
  // Заглушку без картинки в галерею не берём
  const photos = slots.flatMap(s => (s.src ? [{ src: s.src, label: s.label }] : []))

  const image = (slot: { src: string | null; label?: string }) => (
    <MediaTile
      src={slot.src}
      alt={slot.label ? `${alt}: ${slot.label.toLowerCase()}` : alt}
      size='cover'
      emptyLabel={EMPTY_LABEL}
      accessibilityLabel='Открыть фото'
      onPress={() => setOpen(photos.findIndex(p => p.src === slot.src))}
    />
  )

  return (
    <>
      {end ? (
        <View className='flex-row gap-2'>
          {slots.map(slot => (
            <View
              key={slot.label}
              className='min-w-0 flex-1 gap-1.5'
            >
              {image(slot)}
              <Text
                size='xs'
                className='text-sb-ink/55 px-1'
              >
                {slot.label}
              </Text>
            </View>
          ))}
        </View>
      ) : (
        image({ src: start })
      )}
      <PhotoGallery
        photos={photos}
        index={open}
        onClose={() => setOpen(null)}
        alt={alt}
      />
    </>
  )
}
