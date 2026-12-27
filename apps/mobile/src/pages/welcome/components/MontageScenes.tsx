import { View } from 'react-native'
import Animated, { ReduceMotion, ZoomIn } from 'react-native-reanimated'

import { useTheme } from '@/shared/theme/ThemeProvider'
import { Ring } from '@/shared/ui/kit/Ring'
import { Poster, Text } from '@/shared/ui/kit/Typography'

import { CALENDAR, REPS, REST_SECONDS, SCENE_MS } from '../model/montage'
import { useCount } from '../model/use-count'

export const SetScene = () => (
  <View className='bg-sb-ink rounded-hero flex-1 items-center justify-center gap-4'>
    <Poster
      size='3xl'
      className='text-sb-paper leading-[68px]'
    >
      Подход
    </Poster>
    <Poster
      size='hero'
      className='text-sb-blue leading-[154px]'
    >
      1
    </Poster>
  </View>
)

export const RestScene = () => {
  const { colors } = useTheme()
  const left = useCount(REST_SECONDS, 0, SCENE_MS[1])
  const time = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`

  return (
    <View className='bg-sb-blue rounded-hero flex-1 items-center justify-center gap-3'>
      <View className='items-center justify-center'>
        <Ring
          value={1}
          sweep={{ to: 0, ms: SCENE_MS[1] }}
          size={190}
          stroke={16}
          bar={colors.paper}
        />
        <View className='absolute'>
          <Poster
            size='3xl'
            numeric
            className='leading-[68px] text-white'
          >
            {time}
          </Poster>
        </View>
      </View>
      <Text
        size='lg'
        medium
        className='text-white'
      >
        отдых
      </Text>
    </View>
  )
}

export const RepScene = () => {
  const reps = useCount(1, REPS, SCENE_MS[2] - 400)

  return (
    <View className='bg-mint rounded-hero flex-1 items-center justify-center gap-2'>
      <Poster
        size='hero'
        numeric
        className='text-live-ink leading-[154px]'
      >
        {`+${reps}`}
      </Poster>
      <Poster
        size='2xl'
        className='text-live-ink leading-[54px]'
      >
        Ещё повтор
      </Poster>
    </View>
  )
}

// Последний кадр — он и остаётся на экране
export const StreakScene = () => (
  <View className='bg-sb-ink/6 rounded-hero flex-1 items-center justify-center gap-5'>
    <View className='w-[254px] flex-row flex-wrap gap-2'>
      {CALENDAR.map((day) => (
        <View
          key={day.id}
          className='bg-sb-ink/6 size-[29px] rounded-[9px]'
        >
          {day.done && (
            <Animated.View
              entering={ZoomIn.delay(day.id * 40).reduceMotion(ReduceMotion.System)}
              style={{ flex: 1 }}
            >
              <View className='bg-sb-blue flex-1 rounded-[9px]' />
            </Animated.View>
          )}
        </View>
      ))}
    </View>
    <Poster
      size='2xl'
      className='text-sb-ink leading-[54px]'
    >
      Серия растёт
    </Poster>
  </View>
)
