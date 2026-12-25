import { Canvas, Picture, type SkPicture } from '@shopify/react-native-skia'
import type { BodyLevel } from '@sportbot/api/lib/muscle-body'
import { type Href, router } from 'expo-router'
import { useWindowDimensions, View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import type { SharedValue } from 'react-native-reanimated'

import { useMemo } from 'react'

import { Pressable } from '@/shared/ui/kit/Pressable'
import { Segmented } from '@/shared/ui/kit/Segmented'
import { Poster, Text } from '@/shared/ui/kit/Typography'

import { BodyLegend } from './BodyLegend'
import { useMuscleBody } from './use-muscle-body'

export type BodyItem = {
  code: string
  name: string
  level: BodyLevel
  /** Крупная цифра в подписи выбранной мышцы */
  value: string
  /** Слово под названием: «норма», «много» */
  note: string
}

type MuscleMap3DProps = {
  items: BodyItem[]
  /** Что значат ступени, от пустой мышцы к самой нагруженной */
  legend: readonly string[]
  /** Карта словами для экранного диктора */
  label: string
  /** Куда ведёт выбранная мышца; без него ссылки нет */
  linkTo?: (code: string) => Href | undefined
  /** Мышцы заливаются на глазах: итог только что сделанной тренировки */
  reveal?: boolean
}

const SIDES = [
  { value: 'front', label: 'Спереди' },
  { value: 'back', label: 'Сзади' },
] as const

const FIGURES = [
  { value: 'male', label: 'М' },
  { value: 'female', label: 'Ж' },
] as const

// Объёмная карта нагрузки — порт widgets/muscle-body/MuscleMap3D.tsx на Skia: фигуру крутят пальцем,
// тап по мышце приближает её и показывает подходы
export const MuscleMap3D = ({ items, legend, label, linkTo, reveal }: MuscleMap3DProps) => {
  const key = items.map(item => `${item.code}:${item.level}`).join()
  // Ссылка на уровни меняется только вместе с нагрузкой, иначе эффект дёргал бы сцену на каждый рендер
  const levels = useMemo(
    () => Object.fromEntries(items.map(item => [item.code, item.level])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  )
  const { scene, picture, selected, side, figure, turn, changeFigure } = useMuscleBody(levels, reveal)
  const stage = Math.min(440, useWindowDimensions().height * 0.64)
  const current = items.find(item => item.code === selected)
  const link = current && linkTo?.(current.code)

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
    <View className='gap-3'>
      <View
        className='border-foreground bg-card border-[1.5px]'
        style={{ height: stage }}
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
              <Picture picture={picture as SharedValue<SkPicture>} />
            </Canvas>
          </View>
        </GestureDetector>
        <View className='bg-card absolute top-2 right-2'>
          <Segmented
            options={FIGURES}
            value={figure}
            onValueChange={changeFigure}
          />
        </View>
        <View
          pointerEvents='box-none'
          className='absolute inset-x-0 bottom-2 items-center'
        >
          <Segmented
            options={SIDES}
            value={side}
            onValueChange={turn}
          />
        </View>
        {current && (
          <View
            pointerEvents='box-none'
            accessibilityLiveRegion='polite'
            className='absolute top-2 left-3'
          >
            <Poster
              size='2xl'
              tone='primary'
            >
              {current.value}
            </Poster>
            <Poster
              size='xs'
              className='mt-1'
            >
              {current.name}
            </Poster>
            <Text
              size='xs'
              tone='muted'
            >
              {current.note}
            </Text>
            {link && (
              <Pressable
                accessibilityRole='link'
                onPress={() => router.push(link)}
                className='self-start py-1'
              >
                <Text
                  size='sm'
                  className='text-primary underline'
                >
                  Упражнения
                </Text>
              </Pressable>
            )}
          </View>
        )}
      </View>
      <BodyLegend labels={legend} />
    </View>
  )
}
