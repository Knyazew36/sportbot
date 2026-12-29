import { View, useWindowDimensions } from 'react-native'
import { Easing, useDerivedValue, useReducedMotion } from 'react-native-reanimated'
import { Group, Rect, Text, useFont, type SkFont } from '@shopify/react-native-skia'

import { useTheme } from '@/shared/theme/ThemeProvider'
import { fontSources } from '@/shared/theme/fonts'
import { ArtCanvas } from '@/shared/ui/kit/art-skia/ArtCanvas'
import { around, deg, useCycle } from '@/shared/ui/kit/art-skia/motion'
import type { Still } from '@/shared/ui/kit/art-skia/parts'

import { FONT_SIZE, POSTER, ROW_HEIGHT, ROWS, TILT, type PosterRow } from '../model/poster'

// Бегущая строка: три копии подряд, сдвиг ровно на одну — шва не видно
const Lane = ({ row, index, font, still }: Still & { row: PosterRow; index: number; font: SkFont }) => {
  const { colors: c } = useTheme()
  const t = useCycle(row.ms, { ease: Easing.linear, paused: still })
  // Хвостовой пробел в ширину не входит — добавляем его сами
  const length = font.measureText(row.words).width + FONT_SIZE / 4
  const transform = useDerivedValue(() => [{ translateX: -length * (row.back ? 1 - t.value : t.value) }])
  const top = 40 + index * ROW_HEIGHT
  const solid = row.tone === 'solid'

  return (
    <>
      {solid && <Rect x={-80} y={top} width={520} height={ROW_HEIGHT - 8} color={c.blue} />}
      <Group transform={transform}>
        {[0, 1, 2].map((copy) => (
          <Text
            key={copy}
            x={-60 + copy * length}
            y={top + 45}
            text={row.words}
            font={font}
            color={solid ? c.paper : c.ink}
            style={row.tone === 'outline' ? 'stroke' : 'fill'}
            strokeWidth={1.2}
            opacity={row.tone === 'outline' ? 0.35 : 1}
          />
        ))}
      </Group>
    </>
  )
}

// Фон приветствия, вариант «плакат»: наклонные бегущие строки. Только украшение
export const WelcomePoster = () => {
  const { width } = useWindowDimensions()
  const still = useReducedMotion()
  const font = useFont(fontSources.Oswald_700Bold, FONT_SIZE)

  return (
    <View
      pointerEvents='none'
      accessibilityElementsHidden
      importantForAccessibility='no-hide-descendants'
      style={{ width }}
    >
      <ArtCanvas width={POSTER.width} height={POSTER.height}>
        <Group transform={around(POSTER.width / 2, POSTER.height / 2, [{ rotate: deg(TILT) }])}>
          {font && ROWS.map((row, index) => <Lane key={row.words} row={row} index={index} font={font} still={still} />)}
        </Group>
      </ArtCanvas>
    </View>
  )
}
