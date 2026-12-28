import { View, useWindowDimensions } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion, type SharedValue } from 'react-native-reanimated'

import { useCycle } from '@/shared/ui/kit/art-skia/motion'

import { COLUMNS, GAP, LINEAR, rowsFor, WAVE_MS } from '../model/backdrop'

const GUTTER = 20

type DayProps = { wave: SharedValue<number>; phase: number }

// Тренировочный день: заливка едва дышит, со сдвигом по диагонали — по сетке идёт медленная волна
const Day = ({ wave, phase }: DayProps) => {
  const style = useAnimatedStyle(() => ({
    opacity: 0.16 + 0.1 * Math.cos(2 * Math.PI * (wave.value - phase)),
  }))
  return (
    <Animated.View style={[{ flex: 1 }, style]}>
      <View className='bg-sb-blue flex-1 rounded-[12px]' />
    </Animated.View>
  )
}

// Фон приветствия: календарь тренировок через день, книзу растворяется под заголовком. Только украшение
export const WelcomeBackdrop = () => {
  const { width, height } = useWindowDimensions()
  const still = useReducedMotion()
  const wave = useCycle(WAVE_MS, { ease: LINEAR, paused: still })
  const cell = (width - GUTTER * 2 - GAP * (COLUMNS - 1)) / COLUMNS
  const rows = rowsFor(height, cell)

  return (
    <View
      pointerEvents='none'
      accessibilityElementsHidden
      importantForAccessibility='no-hide-descendants'
      style={{ paddingHorizontal: GUTTER, gap: GAP }}
    >
      {Array.from({ length: rows }, (_, row) => (
        <View
          key={row}
          className='flex-row'
          style={{ gap: GAP, opacity: 1 - row / rows }}
        >
          {Array.from({ length: COLUMNS }, (_, column) => (
            <View
              key={column}
              className='bg-sb-ink/5 rounded-[12px]'
              style={{ width: cell, height: cell }}
            >
              {(row * COLUMNS + column) % 2 === 0 && (
                <Day
                  wave={wave}
                  phase={(row + column) / (rows + COLUMNS)}
                />
              )}
            </View>
          ))}
        </View>
      ))}
    </View>
  )
}
