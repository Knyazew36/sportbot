import { useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { X } from 'lucide-react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import PagerView from 'react-native-pager-view';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { cn } from '@/shared/lib/utils';

import { SoftButton } from './SoftButton';
import { Text } from './Typography';
import { ZoomableImage } from './ZoomableImage';

export type GalleryPhoto = { src: string; label?: string };

type PhotoGalleryProps = {
  photos: GalleryPhoto[];
  /** Открытое фото; null — галерея закрыта */
  index: number | null;
  onClose: () => void;
  alt: string;
};

// Содержимое — отдельно: страница и масштаб живут, только пока галерея открыта
const GalleryView = ({ photos, index, onClose, alt }: PhotoGalleryProps & { index: number }) => {
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState(index);
  const [zoomed, setZoomed] = useState(false);

  return (
    // Modal — отдельное окно: жестам нужен свой корень
    <GestureHandlerRootView style={styles.fill}>
      <View className="bg-sb-paper flex-1" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <View className="px-gutter h-14 flex-row items-center justify-end">
          <SoftButton variant="tonal" size="icon" icon={X} accessibilityLabel="Закрыть" onPress={onClose} />
        </View>
        {/* Увеличенное фото двигают пальцем — листание в это время выключено */}
        <PagerView
          style={styles.fill}
          initialPage={index}
          scrollEnabled={!zoomed}
          onPageSelected={(e) => {
            setSelected(e.nativeEvent.position);
            setZoomed(false);
          }}
        >
          {photos.map((photo, i) => (
            <View key={photo.src} className="flex-1 gap-2">
              <ZoomableImage
                src={photo.src}
                alt={photo.label ? `${alt}: ${photo.label.toLowerCase()}` : alt}
                active={i === selected}
                onZoomChange={setZoomed}
              />
              {photo.label ? (
                <Text size="sm" className="text-sb-ink/55 text-center">
                  {photo.label}
                </Text>
              ) : null}
            </View>
          ))}
        </PagerView>
        <View className="h-10 flex-row items-center justify-center gap-1.5">
          {photos.length > 1
            ? photos.map((photo, i) => (
                <View key={photo.src} className={cn('size-2 rounded-full', i === selected ? 'bg-sb-ink' : 'bg-sb-ink/25')} />
              ))
            : null}
        </View>
      </View>
    </GestureHandlerRootView>
  );
};

// Фото на весь экран со свайпом между ними — порт shared/ui/kit/PhotoGallery.tsx: в карточке старт и финиш
// слишком мелкие, чтобы разглядеть положение
export const PhotoGallery = (props: PhotoGalleryProps) => (
  <Modal
    visible={props.index != null}
    animationType="fade"
    statusBarTranslucent
    navigationBarTranslucent
    onRequestClose={props.onClose}
  >
    {props.index != null ? <GalleryView {...props} index={props.index} /> : null}
  </Modal>
);

const styles = StyleSheet.create({ fill: { flex: 1 } });
