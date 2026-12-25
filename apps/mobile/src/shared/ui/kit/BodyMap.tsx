import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';

import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';
import { useTheme } from '@/shared/theme/ThemeProvider';

import { ANTERIOR, type BodyPolygon, type BodyZone, POSTERIOR } from './body-map-data';
import { Pressable } from './Pressable';

export type BodySide = 'front' | 'back';

// Наши коды мышц → зоны фигуры. Средних дельт у фигуры нет: они подсвечивают передние и задние сразу
const ZONES: Record<string, BodyZone[]> = {
  traps: ['trapezius'],
  'front-delts': ['front-deltoids'],
  'mid-delts': ['front-deltoids', 'back-deltoids'],
  'rear-delts': ['back-deltoids'],
  chest: ['chest'],
  lats: ['upper-back'],
  biceps: ['biceps'],
  triceps: ['triceps'],
  forearms: ['forearm'],
  abs: ['abs', 'obliques'],
  'lower-back': ['lower-back'],
  glutes: ['gluteal', 'abductors'],
  quads: ['quadriceps'],
  hamstrings: ['hamstring'],
  adductors: ['adductor'],
  calves: ['calves', 'left-soleus', 'right-soleus'],
};

// Тап по зоне → наш код. Дельты спереди — передние, сзади — задние; голова, шея и колени не выбираются
const PICK: Partial<Record<BodyZone, string>> = {
  trapezius: 'traps',
  'front-deltoids': 'front-delts',
  'back-deltoids': 'rear-delts',
  chest: 'chest',
  'upper-back': 'lats',
  biceps: 'biceps',
  triceps: 'triceps',
  forearm: 'forearms',
  abs: 'abs',
  obliques: 'abs',
  'lower-back': 'lower-back',
  gluteal: 'glutes',
  abductors: 'glutes',
  quadriceps: 'quads',
  hamstring: 'hamstrings',
  adductor: 'adductors',
  calves: 'calves',
  'left-soleus': 'calves',
  'right-soleus': 'calves',
};

const zonesOf = (codes: readonly string[]) => new Set(codes.flatMap((c) => ZONES[c] ?? []));

/** Нагрузка в три ступени одной шкалы: светлее — меньше. Ступени различаются светлотой, а не оттенком */
export type HeatLevel = 1 | 2 | 3;

// Непрозрачность синего поверх фона: тело, «помогают» и три ступени нагрузки — доли color-mix фронта
const BODY_OPACITY = 0.14;
const HALF_OPACITY = 0.45;
const HEAT_OPACITY: Record<HeatLevel, number> = { 1: 0.32, 2: 0.64, 3: 1 };

// Зона может прийти от двух мышц (средние дельты красят и передние, и задние): берём большую ступень
const heatZones = (heat: Readonly<Record<string, HeatLevel>>) => {
  const zones = new Map<BodyZone, HeatLevel>();
  for (const [code, level] of Object.entries(heat))
    for (const zone of ZONES[code] ?? []) zones.set(zone, Math.max(zones.get(zone) ?? 1, level) as HeatLevel);
  return zones;
};

// Тап мимо мышцы (в просвет, по колену) ищет ближайшую в этом радиусе — единицы viewBox, ширина фигуры 100
const REACH = 10;

type Point = [number, number];

const parse = (points: string): Point[] => {
  const n = points.trim().split(/\s+/).map(Number);
  const out: Point[] = [];
  for (let i = 0; i + 1 < n.length; i += 2) out.push([n[i]!, n[i + 1]!]);
  return out;
};

const inside = ([x, y]: Point, poly: Point[]) => {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]!;
    const [xj, yj] = poly[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};

const segmentDistance = ([px, py]: Point, [ax, ay]: Point, [bx, by]: Point) => {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
};

const distance = (p: Point, poly: Point[]) =>
  poly.reduce((min, a, i) => Math.min(min, segmentDistance(p, a, poly[(i + 1) % poly.length]!)), Infinity);

// Полигоны разбираются один раз: тап проверяет их геометрией, а не событиями svg
const SHAPES = {
  front: ANTERIOR.flatMap((z) => z.points.map((points) => ({ muscle: z.muscle, points, poly: parse(points) }))),
  back: POSTERIOR.flatMap((z) => z.points.map((points) => ({ muscle: z.muscle, points, poly: parse(points) }))),
} satisfies Record<BodySide, (Pick<BodyPolygon, 'muscle'> & { points: string; poly: Point[] })[]>;

/** Код мышцы под точкой viewBox: точное попадание, иначе ближайшая выбираемая в радиусе REACH */
const codeAt = (side: BodySide, p: Point) => {
  const shapes = SHAPES[side].filter((s) => PICK[s.muscle]);
  const hit = shapes.find((s) => inside(p, s.poly));
  if (hit) return PICK[hit.muscle];
  const near = shapes
    .map((s) => ({ s, d: distance(p, s.poly) }))
    .filter((c) => c.d <= REACH)
    .sort((a, b) => a.d - b.d)[0];
  return near ? PICK[near.s.muscle] : undefined;
};

type BodyMapProps = {
  side: BodySide;
  /** Залиты сплошным: выбранные или основные */
  selected?: readonly string[];
  /** Залиты наполовину: помогающие мышцы в карточке упражнения */
  secondary?: readonly string[];
  /** Карта нагрузки вместо выбора: код мышцы → ступень. Мышцы без ступени остаются цвета тела */
  heat?: Readonly<Record<string, HeatLevel>>;
  /** Что на картинке — для экранного диктора. По умолчанию — «Тело спереди / сзади» */
  label?: string;
  /** Тап по зоне — код мышцы. Без него карта — просто картинка */
  onToggle?: (code: string) => void;
  className?: string;
};

// Карта тела в цветах плаката — порт shared/ui/kit/BodyMap.tsx на react-native-svg.
// Тело — светлый синий, выбранные мышцы — сплошной синий. Прозрачность синего поверх фона
// даёт те же оттенки, что color-mix во фронте
export const BodyMap = ({ side, selected = [], secondary = [], heat, label, onToggle, className }: BodyMapProps) => {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);
  const full = zonesOf(selected);
  const half = zonesOf(secondary.filter((c) => !selected.includes(c)));
  const levels = heat ? heatZones(heat) : null;
  const opacity = (zone: BodyZone) => {
    if (levels) {
      const level = levels.get(zone);
      return level ? HEAT_OPACITY[level] : BODY_OPACITY;
    }
    return full.has(zone) ? 1 : half.has(zone) ? HALF_OPACITY : BODY_OPACITY;
  };

  const figure = (
    <Svg width="100%" height="100%" viewBox="0 0 100 200">
      {SHAPES[side].map((s, i) => (
        <Polygon key={i} points={s.points} fill={colors.blue} fillOpacity={opacity(s.muscle)} />
      ))}
    </Svg>
  );

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={label ?? (side === 'front' ? 'Тело спереди' : 'Тело сзади')}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      className={cn('aspect-[1/2]', className)}
    >
      {onToggle ? (
        <Pressable
          className="flex-1"
          onPress={(e) => {
            if (!width) return;
            const scale = 100 / width;
            const code = codeAt(side, [e.nativeEvent.locationX * scale, e.nativeEvent.locationY * scale]);
            if (!code) return;
            haptic.tap();
            onToggle(code);
          }}
        >
          {figure}
        </Pressable>
      ) : (
        figure
      )}
    </View>
  );
};
