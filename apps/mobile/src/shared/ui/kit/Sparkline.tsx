import Svg, { Circle, Polyline } from 'react-native-svg';
import { withUniwind } from 'uniwind';

import { cn } from '@/shared/lib/utils';

type SparklineProps = {
  values: number[];
  /**
   * Общая шкала для строк списка: изменение от первой точки в пределах ±RELATIVE_SPAN. Без неё каждый ряд
   * растянут на всю высоту, и +2,5 кг выглядят так же круто, как +30
   */
  relative?: boolean;
  /** Размер и цвет классами: text-primary → цвет линии */
  className?: string;
};

type LineProps = { values: number[]; relative?: boolean; color?: string; width?: number; height?: number };

const W = 56;
const H = 20;

/** Потолок общей шкалы: изменение на четверть от первой точки — уже край графика */
const RELATIVE_SPAN = 0.25;

// Справа остаётся место под точку последнего значения
const LINE_SHARE = 0.94;
const DOT = 2.5;

const Line = ({ values, relative, color = 'currentColor', width = W, height = H }: LineProps) => {
  const first = values[0]!;
  const min = Math.min(...values);
  const range = Math.max(...values) - min;
  // Высота в долях от 20, как viewBox фронта
  const unit = (v: number) => {
    if (relative && first > 0) {
      const change = Math.max(-RELATIVE_SPAN, Math.min(RELATIVE_SPAN, v / first - 1));
      return 10 - (change / RELATIVE_SPAN) * 8;
    }
    // Ряд без изменений — по центру: прижатая к низу линия читается как спад
    return range ? 18 - ((v - min) / range) * 16 : 10;
  };
  const y = (v: number) => (unit(v) / 20) * height;
  const end = width * LINE_SHARE;
  const points = values.map((v, i) => `${(i / (values.length - 1)) * end},${y(v)}`).join(' ');

  return (
    <Svg width={width} height={height} style={{ overflow: 'visible' }}>
      <Polyline points={points} fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
      <Circle cx={end} cy={y(values.at(-1)!)} r={DOT} fill={color} />
    </Svg>
  );
};

// Цвет и размер из классов, как у Icon: text-primary → stroke, w-/h- → размер
const StyledLine = withUniwind(Line, {
  color: { fromClassName: 'className', styleProperty: 'color' },
  width: { fromClassName: 'className', styleProperty: 'width' },
  height: { fromClassName: 'className', styleProperty: 'height' },
});

// Мини-график в строку списка — порт shared/ui/kit/Sparkline.tsx: только форма ряда, без осей; точка — последнее значение
export const Sparkline = ({ values, relative, className }: SparklineProps) =>
  values.length < 2 ? null : (
    <StyledLine values={values} relative={relative} className={cn('text-foreground h-5 w-14', className)} />
  );
