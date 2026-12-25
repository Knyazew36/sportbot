import { View } from 'react-native'

import { useTheme } from '@/shared/theme/ThemeProvider'
import { Text } from '@/shared/ui/kit/Typography'

import { bodyPalette, css } from './palette'

/** Легенда ступеней объёмной карты: labels — по порядку от пустой мышцы к самой нагруженной */
export const BodyLegend = ({ labels }: { labels: readonly string[] }) => {
  const { colors } = useTheme()
  const { ramp } = bodyPalette(colors)
  return (
    <View className='flex-row flex-wrap justify-center gap-x-4 gap-y-2'>
      {labels.map((label, level) => (
        <View
          key={label}
          className='flex-row items-center gap-1.5'
        >
          <View
            className='border-foreground/40 size-3 rounded-full border'
            style={{ backgroundColor: css(ramp[level]!) }}
          />
          <Text
            size='2xs'
            tone='soft'
          >
            {label}
          </Text>
        </View>
      ))}
    </View>
  )
}
