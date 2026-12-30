import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Image } from './Image';

const MAX_SCALE = 4;
const TAP_SCALE = 2.5;

type ZoomableImageProps = {
  src: string;
  alt: string;
  /** false — фото ушло с экрана, масштаб сбрасывается */
  active: boolean;
  onZoomChange: (zoomed: boolean) => void;
};

// Щипок и двойной тап увеличивают, увеличенное двигается пальцем — порт ZoomableImage.tsx фронта
export const ZoomableImage = ({ src, alt, active, onZoomChange }: ZoomableImageProps) => {
  const [zoomed, setZoomed] = useState(false);
  const size = useSharedValue({ width: 0, height: 0 });
  const scale = useSharedValue(1);
  const startScale = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);

  const report = (next: boolean) => {
    setZoomed(next);
    onZoomChange(next);
  };

  useEffect(() => {
    if (active) return;
    scale.set(1);
    x.set(0);
    y.set(0);
    setZoomed(false);
  }, [active, scale, x, y]);

  // Края увеличенного фото не заезжают внутрь рамки
  const clamp = (value: number, side: number, next: number) => {
    'worklet';
    const limit = (side * (next - 1)) / 2;
    return Math.min(limit, Math.max(-limit, value));
  };

  const zoomTo = (next: number) => {
    'worklet';
    const to = Math.min(MAX_SCALE, Math.max(1, next));
    scale.set(withTiming(to));
    x.set(withTiming(clamp(x.value, size.value.width, to)));
    y.set(withTiming(clamp(y.value, size.value.height, to)));
    scheduleOnRN(report, to > 1);
  };

  const pinch = Gesture.Pinch()
    .onStart(() => {
      startScale.set(scale.value);
    })
    .onUpdate((e) => {
      scale.set(Math.min(MAX_SCALE, Math.max(1, startScale.value * e.scale)));
    })
    .onEnd(() => zoomTo(scale.value));

  // Пока фото не увеличено, палец принадлежит листалке
  const pan = Gesture.Pan()
    .enabled(zoomed)
    .onChange((e) => {
      x.set(clamp(x.value + e.changeX, size.value.width, scale.value));
      y.set(clamp(y.value + e.changeY, size.value.height, scale.value));
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => zoomTo(scale.value > 1 ? 1 : TAP_SCALE));

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }, { scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={Gesture.Simultaneous(pinch, pan, doubleTap)}>
      <View
        collapsable={false}
        className="flex-1 overflow-hidden"
        onLayout={(e) => size.set({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
      >
        <Animated.View style={[StyleSheet.absoluteFill, style]}>
          <Image source={src} accessibilityLabel={alt} contentFit="contain" className="size-full" />
        </Animated.View>
      </View>
    </GestureDetector>
  );
};
