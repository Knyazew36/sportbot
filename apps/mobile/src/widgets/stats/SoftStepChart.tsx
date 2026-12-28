import { useEffect, useState } from 'react';
import { View, type GestureResponderEvent } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';
import { Pointer } from 'lucide-react-native';

import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';
import { fonts } from '@/shared/theme/fonts';
import { useTheme } from '@/shared/theme/ThemeProvider';

import { Icon } from '@/shared/ui/kit/Icon';
import { levelDomain, tickIndexes } from '@/shared/ui/kit/trend-ticks';
import { Poster, Text } from '@/shared/ui/kit/Typography';

type Value = {
  value: number;
  /** Значение выбранной точки целиком, если одного числа мало: «65 кг × 8» */
  valueText?: string;
  /** Короткая подпись под точкой: повторы «×8» */
  mark?: string;
};

type Point = Omit<Value, 'value'> & {
  /** Подпись на оси: «21 окт.» */
  label: string;
  /** Подпись выбранной точки, если нужна длиннее оси: «21 октября». По умолчанию — label */
  title?: string;
  /** null — в этот день есть только вторая серия */
  value: number | null;
  /** Вторая серия — подходы в суперсете: своя пунктирная линия, с основной не соединяется */
  alt?: Value;
};

const defaultFormat = (v: number) => v.toString().replace('.', ',');

// На длинном ряду точки сливаются в сплошную полосу и только мешают линии
const MAX_DOTS = 40;
// Подписи под точками на 375px не налезают друг на друга примерно до дюжины
const MAX_MARKS = 12;

const HEIGHT = 190;
// Поля как у AreaChart фронта: сверху 12, по бокам 8 и ещё 6 отступа оси; снизу — строка дат
const PAD = { top: 12, side: 14, axis: 22 };

type XY = [number, number];

// Ступенька с переходом посередине между точками — type="step" у recharts (d3 curveStep)
const stepPath = (pts: XY[]) =>
  pts
    .map(([x, y], i) => {
      if (i === 0) return `M${x},${y}`;
      const mid = (pts[i - 1]![0] + x) / 2;
      return `H${mid}V${y}H${x}`;
    })
    .join('');

// Линия — прямыми отрезками (type="linear" у recharts): сглаживание дорисовывало бы плавность между редкими замерами
const linePath = (pts: XY[]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join('');

type SoftStepChartProps = {
  data: Point[];
  /** Точка, выбранная до первого нажатия; по умолчанию — последняя. У недель — последняя завершённая: текущая ещё идёт */
  initial?: number;
  unit: string;
  /** Как писать значение: для времени — «1:51», а не «111» */
  format?: (value: number) => string;
  /** Ступенька — рабочий вес держится до следующего прироста; линия — для плавных рядов вроде веса тела */
  curve?: 'step' | 'line';
  /** Подсказка, пока точка не выбрана: что именно нажимается — день или неделя */
  hint?: string;
  className?: string;
};

// Мягкий график уровня (вес подхода, расчётный максимум) — порт shared/ui/kit/StepChart.tsx: линия без заливки —
// шкала идёт не от нуля, а площадь под линией читалась бы как количество. Границы шкалы подписаны: минимум и максимум ряда.
// Для сумм по неделям — BarTrend, столбцы от нуля.
// Значение дня — строкой над графиком, а не всплывашкой: всплывашка у краёв уезжает за график.
// Пока день не выбран, строка показывает последний и подсказывает, что точки нажимаются. Палец ведёт по графику — день меняется
export const SoftStepChart = ({ data, initial, unit, format = defaultFormat, curve = 'step', hint = 'нажми на день', className }: SoftStepChartProps) => {
  const { colors } = useTheme();
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const last = data.length - 1;
  const start = initial != null && initial >= 0 && initial <= last ? initial : last;
  const index = picked != null && picked <= last ? picked : start;
  const point = data[index];
  const ticks = tickIndexes(data.length);

  // Проявление слева направо — animationDuration фронта
  const reveal = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (!still) reveal.set(withTiming(1, { duration: 1200, easing: Easing.out(Easing.cubic) }));
  }, [reveal, still]);
  const clip = useAnimatedStyle(() => ({ width: `${reveal.value * 100}%` }));

  const hasAlt = data.some((p) => p.alt);
  const scale = levelDomain(data.flatMap((p) => [p.value, p.alt?.value].filter((v) => v != null)));
  const scaleText = (value: number) => `${format(value)}${unit ? ` ${unit}` : ''}`;
  const plotBottom = HEIGHT - PAD.axis;
  const left = PAD.side;
  const right = Math.max(left, width - PAD.side);
  const x = (i: number) => (last > 0 ? left + (i / last) * (right - left) : (left + right) / 2);
  const y = (v: number) => plotBottom - ((v - scale.low) / (scale.high - scale.low || 1)) * (plotBottom - PAD.top);
  const pts = data.flatMap((p, i): XY[] => (p.value == null ? [] : [[x(i), y(p.value)]]));
  const altPts = data.flatMap((p, i): XY[] => (p.alt ? [[x(i), y(p.alt.value)]] : []));
  const toPath = curve === 'step' ? stepPath : linePath;
  // День только со второй серией показывает её значение
  const shown = (p: Point): Value => (p.value == null ? p.alt! : { ...p, value: p.value });
  const textOf = (v: Value) => v.valueText ?? `${format(v.value)}${unit ? ` ${unit}` : ''}`;

  const pick = (e: GestureResponderEvent) => {
    if (!data.length || right <= left) return;
    const raw = last > 0 ? ((e.nativeEvent.locationX - left) / (right - left)) * last : 0;
    const i = Math.min(last, Math.max(0, Math.round(raw)));
    if (i === picked) return;
    haptic.tap();
    setPicked(i);
  };

  return (
    <View className={cn('gap-2', className)}>
      <View className="min-h-12 flex-row items-end justify-between gap-3 px-2">
        {point ? (
          <View className="min-w-0 shrink">
            <Poster size="md" numeric className="normal-case">
              {textOf(shown(point))}
            </Poster>
            <Text size="xs" numberOfLines={1} className="mt-1.5 text-sb-ink/55">
              {picked == null && index === last ? 'последняя, ' : ''}
              {point.title ?? point.label}
              {point.value == null ? ', в суперсете' : ''}
            </Text>
            {point.value != null && point.alt ? (
              <Text size="xs" numberOfLines={1} className="text-sb-gold">
                в суперсете: {textOf(point.alt)}
              </Text>
            ) : null}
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
      <View
        style={{ height: HEIGHT }}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        // Касание и ведение пальцем выбирают день; вертикальную прокрутку экрана график отдаёт сразу
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={pick}
        onResponderMove={pick}
        onResponderTerminationRequest={() => true}
        accessible={data.length > 0}
        accessibilityRole="image"
        accessibilityLabel={
          data.length
            ? `График: от ${format(scale.min)} до ${format(scale.max)}${unit ? ` ${unit}` : ''}, последнее значение ${textOf(shown(data[last]!))}${data[last]!.value == null ? ', в суперсете' : ''}`
            : undefined
        }
      >
        {width > 0 && (
          <Svg width={width} height={HEIGHT} pointerEvents="none">
            {/* Вместо безымянной сетки — две подписанные линии: максимум и минимум ряда. Подпись — над линией справа */}
            {data.length > 0 &&
              (scale.max > scale.min ? [scale.max, scale.min] : [scale.max]).map((value) => (
                <G key={value}>
                  <Line x1={0} x2={width} y1={y(value)} y2={y(value)} stroke={colors.ink} strokeOpacity={0.1} strokeWidth={1} />
                  <SvgText
                    x={width - 8}
                    y={y(value) - 4}
                    fontSize={11}
                    fontFamily={fonts.sans}
                    textAnchor="end"
                    fill={colors.ink}
                    fillOpacity={0.55}
                  >
                    {scaleText(value)}
                  </SvgText>
                </G>
              ))}
            {/* Крайние подписи прижаты внутрь, как даты */}
            {data.length <= MAX_MARKS &&
              data.map((p, i) =>
                shown(p).mark ? (
                  <SvgText
                    key={`mark-${i}`}
                    x={x(i)}
                    y={y(shown(p).value) + 16}
                    fontSize={11}
                    fontFamily={fonts.sansMedium}
                    textAnchor={i === 0 && last > 0 ? 'start' : i === last && last > 0 ? 'end' : 'middle'}
                    fill={colors.ink}
                  >
                    {shown(p).mark}
                  </SvgText>
                ) : null,
              )}
            {/* Подпись даты у первой и последней точки прижата внутрь: по центру её срезал бы край */}
            {data.map((p, i) =>
              ticks.has(i) ? (
                <SvgText
                  key={i}
                  x={x(i)}
                  y={HEIGHT - 6}
                  fontSize={11}
                  fontFamily={fonts.sans}
                  textAnchor={i === 0 && last > 0 ? 'start' : i === last && last > 0 ? 'end' : 'middle'}
                  fill={colors.ink}
                  fillOpacity={0.55}
                >
                  {p.label}
                </SvgText>
              ) : null,
            )}
          </Svg>
        )}
        {width > 0 && (
          <Animated.View pointerEvents="none" className="absolute inset-y-0 left-0 overflow-hidden" style={clip}>
            <Svg width={width} height={HEIGHT}>
              <Path d={toPath(altPts)} fill="none" stroke={colors.gold} strokeWidth={2} strokeDasharray="5 4" strokeLinejoin="round" />
              {/* Одна точка линии не образует — без кружка её не было бы видно и на длинном ряду */}
              {(data.length <= MAX_DOTS || altPts.length === 1) &&
                altPts.map(([px, py], i) => (
                  <Circle key={`alt-${i}`} cx={px} cy={py} r={3} fill={colors.gold} stroke={colors.sheet} strokeWidth={1.5} />
                ))}
              <Path d={toPath(pts)} fill="none" stroke={colors.blue} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
              {data.length <= MAX_DOTS &&
                pts.map(([px, py], i) => (
                  <Circle key={i} cx={px} cy={py} r={3} fill={colors.blue} stroke={colors.sheet} strokeWidth={1.5} />
                ))}
            </Svg>
          </Animated.View>
        )}
        {width > 0 && point && (
          <Svg width={width} height={HEIGHT} pointerEvents="none" style={{ position: 'absolute' }}>
            <Line
              x1={x(index)}
              x2={x(index)}
              y1={PAD.top}
              y2={plotBottom}
              stroke={colors.ink}
              strokeWidth={1}
              strokeDasharray="3 3"
            />
            {point.alt && (
              <Circle cx={x(index)} cy={y(point.alt.value)} r={5} fill={colors.gold} stroke={colors.sheet} strokeWidth={2} />
            )}
            {point.value != null && (
              <Circle cx={x(index)} cy={y(point.value)} r={6} fill={colors.blue} stroke={colors.sheet} strokeWidth={2} />
            )}
          </Svg>
        )}
      </View>
      {hasAlt ? (
        <View className="flex-row gap-4 px-2">
          <View className="flex-row items-center gap-1.5">
            <View className="h-0.5 w-4 bg-sb-blue" />
            <Text size="2xs" className="text-sb-ink/55">
              обычные
            </Text>
          </View>
          <View className="flex-row items-center gap-1.5">
            <View className="flex-row gap-1">
              <View className="h-0.5 w-1.5 bg-sb-gold" />
              <View className="h-0.5 w-1.5 bg-sb-gold" />
            </View>
            <Text size="2xs" className="text-sb-ink/55">
              в суперсете
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
};
