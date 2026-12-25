import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { Pointer } from 'lucide-react-native';

import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';
import { useTheme } from '@/shared/theme/ThemeProvider';

import { Icon } from './Icon';
import { Hatch } from './Patterns';
import { Pressable } from './Pressable';
import { tickIndexes } from './trend-ticks';
import { Eyebrow, Poster, Text } from './Typography';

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

// Высота поля столбцов: столбцы и линия среднего считаются от неё одной
const PLOT = 130;

type BarTrendProps = {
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
  className?: string;
};

// Столбцы от нуля — порт shared/ui/kit/BarTrend.tsx. Суммы и доли по интервалам (тоннаж за неделю, тренировки
// из плана): высота столбца и есть количество. Линия с обрезанной осью для них врёт: рост на 5% занимал бы
// всю высоту. Значение столбца — строкой над графиком, как у StepChart; справа подписан верх шкалы, низ — всегда ноль
export const BarTrend = ({
  data,
  initial,
  unit,
  format = defaultFormat,
  hint = 'нажми на неделю',
  average,
  label,
  className,
}: BarTrendProps) => {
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
    <View className={cn('gap-2', className)}>
      <View className="min-h-12 flex-row items-end justify-between gap-3">
        {point ? (
          <View className="min-w-0 shrink">
            <Poster size="md" numeric>
              {point.head ?? `${format(point.value)}${unit ? ` ${unit}` : ''}`}
            </Poster>
            {/* Отступ обязателен: у плакатного шрифта тесный межстрочный, подпись без него липнет к числу */}
            <Eyebrow className="mt-1.5">{point.title ?? point.label}</Eyebrow>
          </View>
        ) : null}
        {picked == null ? (
          <View className="shrink-0 flex-row items-center gap-1">
            <Icon as={Pointer} className="text-primary size-3.5" />
            <Eyebrow tone="primary">{hint}</Eyebrow>
          </View>
        ) : null}
      </View>
      {/* Верх шкалы — своей строкой над полем: внутри поля подпись ложилась бы на столбцы и линию среднего */}
      <Text
        accessibilityLabel={`${label}. Верх шкалы — ${top}`}
        numberOfLines={1}
        className="text-foreground/70 -mb-1 self-end text-[11px] leading-[14px]"
      >
        {top}
      </Text>
      <View accessibilityLabel={label} className="border-sb-rule border-t" style={{ height: PLOT + 1 }}>
        {/* Нижняя линия — отдельным слоем: у рамки RN один цвет на все стороны надёжнее двух */}
        <View className="border-foreground/70 flex-1 border-b-[1.5px]">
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
                    className={cn(
                      'absolute inset-x-0 bottom-0 border-[1.5px] border-b-0',
                      i === index ? 'border-foreground' : 'border-foreground/45',
                    )}
                    style={{ height: share(d.cap) }}
                  />
                )}
                <View
                  className={cn(
                    'absolute inset-x-0 bottom-0 overflow-hidden',
                    !d.pending && 'bg-primary',
                    !d.pending && i !== index && 'opacity-55',
                    // Рамка пунктиром со всех сторон: пунктир на трёх сторонах из четырёх RN рисует не везде
                    d.pending && i !== index && 'border-foreground/60 border border-dashed',
                    i === index && 'border-foreground border-[1.5px]',
                  )}
                  style={{ height: share(d.value), minHeight: d.value > 0 ? 2 : 0 }}
                >
                  {d.pending && <Hatch color={colors.hatch} />}
                </View>
              </Pressable>
            ))}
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
                  <Line x1="0" x2="100%" y1={0.5} y2={0.5} stroke={colors.ink} strokeOpacity={0.6} strokeWidth={1} strokeDasharray="4 3" />
                </Svg>
                <Text className="bg-background text-foreground/70 absolute -top-2 left-0 pr-1 text-[11px] leading-[14px]">
                  среднее
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>
      {/* Подписи дат — по центру своего столбца; первая и последняя прижаты внутрь, иначе их срезал бы край */}
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className="h-4 flex-row gap-[3px]"
      >
        {data.map((d, i) => (
          <View key={i} className="min-w-0 flex-1">
            {ticks.has(i) && (
              <View
                className={cn(
                  'absolute top-0',
                  i === 0 ? 'left-0 w-24 items-start' : i === last ? 'right-0 w-24 items-end' : '-right-12 -left-12 items-center',
                )}
              >
                <Text numberOfLines={1} className="text-foreground/70 text-[11px] leading-[14px]">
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
