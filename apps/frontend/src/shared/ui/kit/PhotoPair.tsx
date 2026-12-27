import { useState } from 'react'

import { MediaTile } from './MediaTile'
import { PhotoGallery } from './PhotoGallery'
import { Text } from './Typography'

type PhotoPairProps = {
  start: string | null
  /** Финишное положение; нет — показываем одну крупную картинку, как раньше */
  end: string | null
  alt: string
}

// Картинка записи справочника: старт и финиш рядом, чтобы движение читалось без видео.
// Тап открывает галерею на весь экран
export const PhotoPair = ({ start, end, alt }: PhotoPairProps) => {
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
      size='cover'
      src={slot.src}
      alt={slot.label ? `${alt}: ${slot.label.toLowerCase()}` : alt}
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
              className='flex flex-col gap-1.5'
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
