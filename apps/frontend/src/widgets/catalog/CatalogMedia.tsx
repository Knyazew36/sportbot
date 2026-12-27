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
      emptyLabel='картинку добавит админ'
      aria-label='Открыть фото'
      onClick={() => setOpen(photos.findIndex(p => p.src === slot.src))}
    />
  )

  return (
    <>
      {end ? (
        <div className='grid grid-cols-2 gap-2'>
          {slots.map(slot => (
            <figure
              key={slot.label}
              className='flex min-w-0 flex-col gap-1.5'
            >
              {image(slot)}
              <Text
                as='figcaption'
                size='xs'
                className='text-sb-ink/55 px-1'
              >
                {slot.label}
              </Text>
            </figure>
          ))}
        </div>
      ) : (
        image({ src: start })
      )}
      {photos.length > 0 && (
        <PhotoGallery
          photos={photos}
          index={open}
          onOpenChange={o => !o && setOpen(null)}
          alt={alt}
        />
      )}
    </>
  )
}
