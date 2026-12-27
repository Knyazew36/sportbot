import type { BodyLevel } from '@sportbot/api/lib/muscle-body'
import { type Href, router } from 'expo-router'
import { useWindowDimensions, View } from 'react-native'

import { useMemo } from 'react'

import { Pressable } from '@/shared/ui/kit/Pressable'
import { Poster, Text, Title } from '@/shared/ui/kit/Typography'

import { BodyLegend } from './BodyLegend'
import { BodyStage } from './BodyStage'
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
  const { scene, picture, selected, side, turn } = useMuscleBody(levels, { reveal })
  const stage = Math.min(440, useWindowDimensions().height * 0.64)
  const current = items.find(item => item.code === selected)
  const link = current && linkTo?.(current.code)

  return (
    <View className='gap-3'>
      <BodyStage
        scene={scene}
        picture={picture}
        side={side}
        onTurn={turn}
        label={label}
        height={stage}
      >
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
            <Title
              size='sm'
              className='mt-1'
            >
              {current.name}
            </Title>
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
                hitSlop={10}
                className='self-start py-1'
              >
                <Text
                  size='sm'
                  className='text-sb-blue underline'
                >
                  Упражнения
                </Text>
              </Pressable>
            )}
          </View>
        )}
      </BodyStage>
      <BodyLegend labels={legend} />
    </View>
  )
}
