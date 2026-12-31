import { X } from 'lucide-react-native'
import { Modal, useWindowDimensions, View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import PagerView from 'react-native-pager-view'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useState } from 'react'

import { cn } from '@/shared/lib/utils'

import { SoftButton } from './SoftButton'
import { Text } from './Typography'
import { ZoomableImage } from './ZoomableImage'

export type GalleryPhoto = { src: string; label?: string }

type PhotoGalleryProps = {
  photos: GalleryPhoto[]
  /** Открытая фото; null — галерея закрыта */
  index: number | null
  onClose: () => void
  alt: string
}

// Фото на весь экран со свайпом между ними: в карточке старт и финиш слишком мелкие, чтобы разглядеть положение.
// Порт PhotoGallery фронта. Жестам внутри окна нужен свой GestureHandlerRootView
export const PhotoGallery = ({ photos, index, onClose, alt }: PhotoGalleryProps) => (
  <Modal
    visible={index !== null}
    animationType='fade'
    statusBarTranslucent
    navigationBarTranslucent
    onRequestClose={onClose}
  >
    {index !== null && (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Pages
          photos={photos}
          start={index}
          onClose={onClose}
          alt={alt}
        />
      </GestureHandlerRootView>
    )}
  </Modal>
)

type PagesProps = Pick<PhotoGalleryProps, 'photos' | 'onClose' | 'alt'> & { start: number }

const Pages = ({ photos, start, onClose, alt }: PagesProps) => {
  const { width, height } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const [selected, setSelected] = useState(start)
  const [zoomed, setZoomed] = useState(false)

  return (
    <View className='bg-background flex-1 justify-center gap-4'>
      <PagerView
        initialPage={start}
        scrollEnabled={!zoomed}
        onPageSelected={e => setSelected(e.nativeEvent.position)}
        // Фото и подпись под ним
        style={{ height: height * 0.7 + 28 }}
      >
        {photos.map(photo => (
          // Страница пейджера не должна схлопываться нативной оптимизацией разметки
          <View
            key={photo.src}
            collapsable={false}
            className='items-center gap-2'
          >
            <ZoomableImage
              src={photo.src}
              alt={photo.label ? `${alt}: ${photo.label.toLowerCase()}` : alt}
              width={width}
              height={height * 0.7}
              onZoomChange={setZoomed}
            />
            {photo.label ? (
              <Text
                size='sm'
                className='text-sb-ink/55'
              >
                {photo.label}
              </Text>
            ) : null}
          </View>
        ))}
      </PagerView>
      {photos.length > 1 && (
        <View className='flex-row justify-center gap-1.5'>
          {photos.map((photo, i) => (
            <View
              key={photo.src}
              className={cn('size-2 rounded-full', i === selected ? 'bg-sb-ink' : 'bg-sb-ink/25')}
            />
          ))}
        </View>
      )}
      <View
        className='absolute right-3'
        style={{ top: insets.top + 8 }}
      >
        <SoftButton
          size='icon'
          icon={X}
          accessibilityLabel='Закрыть'
          onPress={onClose}
        />
      </View>
    </View>
  )
}
