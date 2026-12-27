import { Canvas, Picture, type SkPicture } from '@shopify/react-native-skia'
import { View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import type { SharedValue } from 'react-native-reanimated'

import { type ReactNode, useMemo } from 'react'

import { SoftTabs } from '@/shared/ui/kit/SoftTabs'

import type { BodyScene } from './scene'
import type { Side } from './use-muscle-body'

const SIDES = [
  { value: 'front', label: 'Спереди' },
  { value: 'back', label: 'Сзади' },
] as const

type BodyStageProps = {
  scene: BodyScene
  picture: SharedValue<SkPicture>
  side: Side
  onTurn: (side: Side) => void
  /** Карта словами для экранного диктора */
  label: string
  height: number
  children?: ReactNode
}

// Рамка объёмной фигуры: холст с жестами и переключатель стороны
export const BodyStage = ({ scene, picture, side, onTurn, label, height, children }: BodyStageProps) => {
  // Горизонтальный свайп крутит фигуру, вертикальный остаётся прокрутке экрана
  const gesture = useMemo(
    () =>
      Gesture.Exclusive(
        Gesture.Pan()
          .runOnJS(true)
          .activeOffsetX([-8, 8])
          .failOffsetY([-10, 10])
          .onStart(() => scene.dragStart())
          .onChange(e => scene.drag(e.changeX))
          .onFinalize(() => scene.dragEnd()),
        Gesture.Tap()
          .runOnJS(true)
          .onEnd(e => scene.tap(e.x, e.y)),
      ),
    [scene],
  )

  return (
    <View
      className='bg-sb-sheet rounded-tile overflow-hidden'
      style={{ height }}
    >
      <GestureDetector gesture={gesture}>
        <View
          accessible
          accessibilityRole='image'
          accessibilityLabel={label}
          className='flex-1'
          onLayout={e => scene.setSize(e.nativeEvent.layout.width, e.nativeEvent.layout.height)}
        >
          <Canvas style={{ flex: 1 }}>
            <Picture picture={picture} />
          </Canvas>
        </View>
      </GestureDetector>
      <View
        pointerEvents='box-none'
        className='absolute inset-x-0 bottom-2 items-center'
      >
        <SoftTabs
          options={SIDES}
          value={side}
          onValueChange={onTurn}
          size='sm'
          ariaLabel='Сторона фигуры'
          className='self-center'
        />
      </View>
      {children}
    </View>
  )
}
