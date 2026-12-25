import { WEEKLY_SETS_MAX, WEEKLY_SETS_MIN } from '@sportbot/api/lib/strength'
import { type Href, router } from 'expo-router'
import { ChevronRight } from 'lucide-react-native'
import { View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated'

import { type ReactNode, useEffect } from 'react'

import { haptic } from '@/shared/lib/haptics'
import { cn } from '@/shared/lib/utils'
import { useTheme } from '@/shared/theme/ThemeProvider'
import { Icon } from '@/shared/ui/kit/Icon'
import { Hatch } from '@/shared/ui/kit/Patterns'
import { Pressable } from '@/shared/ui/kit/Pressable'
import { Eyebrow, Poster, Text } from '@/shared/ui/kit/Typography'

import { ZONE_LABEL, zoneOf } from './muscle-zones'
import { StatsSection } from './StatsSection'

export type MuscleLoadItem = { muscleId?: number; name: string; sets: number; forgotten?: boolean }

type MuscleLoadProps = {
  items: MuscleLoadItem[]
  title?: string
  /** Пояснение к числам справа от заголовка */
  aside?: string
  /** Что значат цифры */
  note?: string
  /** Вывод словами над списком: что отстаёт и что забыто */
  summary?: ReactNode
  /** Карта тела над полосами */
  map?: ReactNode
  /** Куда ведёт мышца: прогресс весов по ней. Без него строки не нажимаются (превью) */
  linkTo?: (item: MuscleLoadItem) => Href
}

// Нагрузка по мышцам — порт widgets/stats/MuscleLoad.tsx: полосы в подходах, забытые группы заштрихованы
export const MuscleLoad = ({
  items,
  title = 'Нагрузка по мышцам',
  aside = 'подходов за неделю',
  note = 'Подходы на мышцу: основная в упражнении — 1, вспомогательная — 0,5.',
  summary,
  map,
  linkTo,
}: MuscleLoadProps) => {
  // Шкала не короче нормы, иначе зона 10–20 не поместилась бы
  const max = Math.max(...items.map(m => m.sets), WEEKLY_SETS_MAX)
  const zone = { left: WEEKLY_SETS_MIN / max, width: (WEEKLY_SETS_MAX - WEEKLY_SETS_MIN) / max }
  return (
    <StatsSection
      title={title}
      aside={aside}
      note={note}
    >
      {summary ? <Text size='sm'>{summary}</Text> : null}
      {map}
      {/* Шкала одна на все строки: без чисел зона ориентира была бы просто полосой */}
      {items.length > 0 && (
        <View
          accessibilityElementsHidden
          importantForAccessibility='no-hide-descendants'
          className='flex-row items-center gap-3'
        >
          <View className='w-[104px]' />
          <View className='h-4 min-w-0 flex-1'>
            <ScaleTick
              value={0}
              share={0}
              edge
            />
            <ScaleTick
              value={WEEKLY_SETS_MIN}
              share={WEEKLY_SETS_MIN / max}
            />
            <ScaleTick
              value={WEEKLY_SETS_MAX}
              share={WEEKLY_SETS_MAX / max}
            />
          </View>
          <View className='w-11' />
          {linkTo && <View className='size-4' />}
        </View>
      )}
      <View className='gap-2'>
        {items.map((m, i) => (
          <MuscleRow
            key={m.name}
            to={linkTo?.(m)}
            label={`${m.name}: ${m.sets.toString().replace('.', ',')} подходов в неделю, ${ZONE_LABEL[zoneOf(m)]}`}
          >
            {/* Колонки 104 · полоса · 44 · стрелка — grid-cols фронта */}
            <View className='w-[104px]'>
              <Text
                size='sm'
                tone={m.forgotten ? 'muted' : 'inherit'}
                numberOfLines={2}
              >
                {m.name}
              </Text>
              {!m.forgotten && (
                <Eyebrow
                  size='sm'
                  className='mt-0.5'
                >
                  {ZONE_LABEL[zoneOf(m)]}
                </Eyebrow>
              )}
            </View>
            <View className='min-w-0 flex-1'>
              {m.forgotten ? (
                <Forgotten />
              ) : (
                <Bar
                  share={m.sets / max}
                  index={i}
                  zone={zone}
                />
              )}
            </View>
            <Poster
              size='sm'
              className='w-11 text-right'
            >
              {m.sets.toString().replace('.', ',')}
            </Poster>
            {linkTo && (
              <Icon
                as={ChevronRight}
                className='text-foreground/40 size-4'
              />
            )}
          </MuscleRow>
        ))}
      </View>
    </StatsSection>
  )
}

// Подпись шкалы по центру своей отметки; ноль прижат к левому краю
const TICK_WIDTH = 32

const ScaleTick = ({ value, share, edge }: { value: number; share: number; edge?: boolean }) => (
  <View
    className={cn('absolute top-0', edge ? 'items-start' : 'items-center')}
    style={{ left: `${share * 100}%`, width: TICK_WIDTH, marginLeft: edge ? 0 : -TICK_WIDTH / 2 }}
  >
    <Text
      numberOfLines={1}
      className='text-foreground/70 text-[11px] leading-[14px]'
    >
      {value}
    </Text>
  </View>
)

/** Полоса подходов: вырастает слева лесенкой по строкам */
const Bar = ({ share, index, zone }: { share: number; index: number; zone: { left: number; width: number } }) => {
  const grow = useSharedValue(0)

  useEffect(() => {
    grow.set(withDelay(250 + index * 50, withTiming(share, { duration: 800, easing: Easing.bezier(0.2, 0.8, 0.2, 1) })))
  }, [grow, index, share])

  const style = useAnimatedStyle(() => ({ width: `${grow.value * 100}%` }))

  return (
    <View className='h-6'>
      {/* Зона нормы: подсказывает, мало или много, не споря с самой полосой */}
      <View
        pointerEvents='none'
        className='bg-primary/10 border-primary/40 absolute inset-y-0 border-x border-dashed'
        style={{ left: `${zone.left * 100}%`, width: `${zone.width * 100}%` }}
      />
      <Animated.View
        className='bg-primary h-full rounded-r-[4px]'
        style={style}
      />
    </View>
  )
}

const Forgotten = () => {
  const { colors } = useTheme()
  return (
    <View className='border-foreground/30 h-6 flex-row items-center overflow-hidden border border-dashed px-2'>
      <Hatch color={colors.hatch} />
      <Eyebrow
        size='sm'
        className='bg-background text-foreground/70 px-1'
      >
        забыто
      </Eyebrow>
    </View>
  )
}

type MuscleRowProps = { to?: Href; label: string; children: ReactNode }

// Строка мышцы: со ссылкой — вся строка нажимается и ведёт на прогресс весов
const MuscleRow = ({ to, label, children }: MuscleRowProps) => {
  const row = 'flex-row items-center gap-3'
  if (!to)
    return (
      <View
        accessible
        accessibilityRole='image'
        accessibilityLabel={label}
        className={row}
      >
        {children}
      </View>
    )
  return (
    <Pressable
      accessibilityRole='link'
      accessibilityLabel={label}
      onPress={() => {
        haptic.tap()
        router.push(to)
      }}
      className={cn(row, 'active:bg-foreground/5 -mx-1 px-1 py-0.5')}
    >
      {children}
    </Pressable>
  )
}
