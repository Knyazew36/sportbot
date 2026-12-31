import { View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

import { useState } from 'react'

import { Image } from './Image'

const MAX_SCALE = 4
const TAP_SCALE = 2.5

type ZoomableImageProps = {
  src: string
  alt: string
  width: number
  height: number
  /** Пока фото увеличено, палец двигает его, а не листает галерею */
  onZoomChange: (zoomed: boolean) => void
}

// Фото с увеличением щипком и двойным тапом — ZoomableImage фронта
export const ZoomableImage = ({ src, alt, width, height, onZoomChange }: ZoomableImageProps) => {
  const [zoomed, setZoomed] = useState(false)
  const scale = useSharedValue(1)
  const x = useSharedValue(0)
  const y = useSharedValue(0)
  const startScale = useSharedValue(1)
  const startX = useSharedValue(0)
  const startY = useSharedValue(0)

  const report = (value: boolean) => {
    setZoomed(value)
    onZoomChange(value)
  }

  // Увеличенное фото не уезжает дальше своего края
  const clamp = (value: number, size: number, at: number) => {
    'worklet'
    const limit = (size * (at - 1)) / 2
    return Math.min(limit, Math.max(-limit, value))
  }

  const settle = (next: number) => {
    'worklet'
    if (next <= 1) {
      scale.set(withTiming(1))
      x.set(withTiming(0))
      y.set(withTiming(0))
    }
    scheduleOnRN(report, next > 1)
  }

  const pinch = Gesture.Pinch()
    .onStart(() => {
      startScale.set(scale.get())
      startX.set(x.get())
      startY.set(y.get())
    })
    .onUpdate(e => {
      const next = Math.min(MAX_SCALE, Math.max(1, startScale.get() * e.scale))
      const ratio = next / startScale.get()
      // Точка под пальцами остаётся на месте
      const fx = e.focalX - width / 2
      const fy = e.focalY - height / 2
      scale.set(next)
      x.set(clamp(fx - (fx - startX.get()) * ratio, width, next))
      y.set(clamp(fy - (fy - startY.get()) * ratio, height, next))
    })
    .onEnd(() => settle(scale.get()))

  const pan = Gesture.Pan()
    .enabled(zoomed)
    .maxPointers(1)
    .onStart(() => {
      startX.set(x.get())
      startY.set(y.get())
    })
    .onUpdate(e => {
      x.set(clamp(startX.get() + e.translationX, width, scale.get()))
      y.set(clamp(startY.get() + e.translationY, height, scale.get()))
    })

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(e => {
      const next = scale.get() > 1 ? 1 : TAP_SCALE
      if (next > 1) {
        scale.set(withTiming(next))
        x.set(withTiming(clamp((width / 2 - e.x) * (next - 1), width, next)))
        y.set(withTiming(clamp((height / 2 - e.y) * (next - 1), height, next)))
      }
      settle(next)
    })

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }, { scale: scale.value }],
  }))

  return (
    <GestureDetector gesture={Gesture.Simultaneous(pinch, pan, doubleTap)}>
      <View
        collapsable={false}
        className='overflow-hidden'
        style={{ width, height }}
      >
        <Animated.View style={[{ width, height }, style]}>
          <Image
            source={src}
            accessibilityLabel={alt}
            contentFit='contain'
            className='size-full'
          />
        </Animated.View>
      </View>
    </GestureDetector>
  )
}
