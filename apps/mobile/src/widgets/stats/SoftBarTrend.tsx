import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { Pointer } from 'lucide-react-native';

import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Icon } from '@/shared/ui/kit/Icon';
import { Pressable } from '@/shared/ui/kit/Pressable';
import { tickIndexes } from '@/shared/ui/kit/trend-ticks';
import { Poster, Text } from '@/shared/ui/kit/Typography';

export type TrendBar = {
  /** Подпись на оси: «с 21 дек» */
  label: string;
  /** Подпись выбранного столбца: «неделя с 21 дек · 2 из 3 тренировок». По умолчанию — label */
  title?: string;
  /** Значение выбранного столбца строкой, если число с единицей не подходит: «2 из 3» */
  head?: string;
  value: number;
  /** Потолок столбца контуром: сколько было запланировано. Без него столбец просто залит */
  cap?: number;
  /** Интервал ещё идёт: столбец заштрихован, итог у него не окончательный */
  pending?: boolean;
};

const defaultFormat = (v: number) => v.toLocaleString('ru-RU');

// Классы цвета столбцов — строками целиком: собранные из частей Tailwind не увидит
const TONE = {
  blue: { bar: 'bg-sb-blue', pending: 'border-sb-blue border border-dashed', picked: 'bg-sb-blue/30', rest: 'bg-sb-blue/10' },
  fast: { bar: 'bg-sb-fast', pending: 'border-sb-fast border border-dashed', picked: 'bg-sb-fast/30', rest: 'bg-sb-fast/10' },
} as const;

// Высота поля столбцов: столбцы и линия среднего считаются от неё одной
const PLOT = 130;

type SoftBarTrendProps = {
  data: TrendBar[];
  /** Столбец, выбранный до первого нажатия; по умолчанию — последний */
  initial?: number;
  unit: string;
  format?: (value: number) => string;
  /** Подсказка, пока столбец не выбран: что именно нажимается */
  hint?: string;
  /** Линия среднего по завершённым интервалам */
  average?: number;
  /** Что нарисовано — для экранного диктора: «Тоннаж по неделям» */
  label: string;
  /** Цвет столбцов: fast — график голодания */
  tone?: keyof typeof TONE;
};

// Столбцы от нуля — порт shared/ui/kit/BarTrend.tsx: суммы и доли по интервалам, высота столбца и есть количество.
// Значение столбца — строкой над графиком; справа подписан верх шкалы, низ — всегда ноль
export const SoftBarTrend = ({
  data,
  initial,
  unit,
  format = defaultFormat,
  hint = 'нажми на неделю',
  average,
  label,
  tone = 'blue',
}: SoftBarTrendProps) => {
  const bar = TONE[tone];
  const { colors } = useTheme();
  const [picked, setPicked] = useState<number | null>(null);
  const last = data.length - 1;
  const start = initial != null && initial >= 0 && initial <= last ? initial : last;
  const index = picked != null && picked <= last ? picked : start;
  const point = data[index];
  const ticks = tickIndexes(data.length);
  const max = Math.max(1, ...data.map((d) => Math.max(d.value, d.cap ?? 0)));
  const share = (v: number) => `${(v / max) * 100}%` as const;
  const top = `${format(max)}${unit ? ` ${unit}` : ''}`;

  const pick = (i: number) => {
    if (i === picked) return;
    haptic.tap();
    setPicked(i);
  };

  return (
    <View className="gap-2">
      <View className="min-h-12 flex-row items-end justify-between gap-3">
        {point ? (
          <View className="min-w-0 shrink">
            <Poster size="md" numeric className="normal-case">
              {point.head ?? `${format(point.value)}${unit ? ` ${unit}` : ''}`}
            </Poster>
            <Text size="xs" className="mt-1.5 text-sb-ink/55">
              {point.title ?? point.label}
            </Text>
          </View>
        ) : null}
        {picked == null ? (
          <View className="shrink-0 flex-row items-center gap-1">
            <Icon as={Pointer} className="text-sb-ink/55 size-3.5" />
            <Text size="2xs" className="text-sb-ink/55">
              {hint}
            </Text>
          </View>
        ) : null}
      </View>
      {/* Верх шкалы — своей строкой над полем: внутри поля подпись ложилась бы на столбцы и линию среднего */}
      <Text
        size="2xs"
        numberOfLines={1}
        accessibilityLabel={`${label}. Верх шкалы — ${top}`}
        className="-mb-1 self-end text-sb-ink/55"
      >
        {top}
      </Text>
      <View accessibilityLabel={label} style={{ height: PLOT }}>
        <View className="flex-1 flex-row items-end gap-[3px]">
          {data.map((d, i) => (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={`${d.title ?? d.label}${d.pending ? ', ещё идёт' : ''}`}
              accessibilityState={{ selected: i === index }}
              onPress={() => pick(i)}
              className="h-full min-w-0 flex-1"
            >
              {d.cap != null && d.cap > 0 && (
                <View
                  className={cn('absolute inset-x-0 bottom-0 rounded-t-[8px]', i === index ? 'bg-sb-ink/15' : 'bg-sb-ink/6')}
                  style={{ height: share(d.cap) }}
                />
              )}
              <View
                className={cn(
                  'absolute inset-x-0 bottom-0 rounded-t-[8px]',
                  d.pending ? bar.pending : bar.bar,
                  d.pending && (i === index ? bar.picked : bar.rest),
                  !d.pending && i !== index && 'opacity-45',
                )}
                style={{ height: share(d.value), minHeight: d.value > 0 ? 4 : 0 }}
              />
            </Pressable>
          ))}
        </View>
        {average != null && average > 0 && (
          <View
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            className="absolute inset-x-0"
            style={{ bottom: share(average) }}
          >
            {/* Пунктир — линией svg: пунктирная рамка с одной стороны в RN ненадёжна */}
            <Svg width="100%" height={1}>
              <Line x1="0" x2="100%" y1={0.5} y2={0.5} stroke={colors.ink} strokeOpacity={0.45} strokeWidth={1} strokeDasharray="4 3" />
            </Svg>
            <Text size="2xs" className="bg-sb-sheet absolute -top-2 left-0 rounded-full pr-1.5 text-sb-ink/55">
              среднее
            </Text>
          </View>
        )}
      </View>
      <View className="bg-sb-ink/10 -mt-2 h-px" />
      {/* Подписи дат — по центру своего столбца; первая и последняя прижаты внутрь, иначе их срезал бы край */}
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className="h-4 flex-row gap-[3px]">
        {data.map((d, i) => (
          <View key={i} className="min-w-0 flex-1">
            {ticks.has(i) && (
              <View
                className={cn(
                  'absolute top-0',
                  i === 0 ? 'left-0 w-24 items-start' : i === last ? 'right-0 w-24 items-end' : '-right-12 -left-12 items-center',
                )}
              >
                <Text size="2xs" numberOfLines={1} className="text-sb-ink/55">
                  {d.label}
                </Text>
              </View>
            )}
          </View>
        ))}
      </View>
    </View>
  );
};
