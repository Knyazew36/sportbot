import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSharedValue } from 'react-native-reanimated';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';
import { Flag, Timer, Utensils } from 'lucide-react-native';
import { useCSSVariable } from 'uniwind';

import {
  eatingStart,
  formatFastDuration,
  fromDayMinutes,
  MINUTES_IN_DAY,
  toDayMinutes,
} from '@sportbot/api/entities/fasting';

import { haptic } from '@/shared/lib/haptics';
import { cn } from '@/shared/lib/utils';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Icon } from '@/shared/ui/kit/Icon';
import { Poster, Text, Unit } from '@/shared/ui/kit/Typography';

import {
  DIAL,
  dialArc,
  dialPoint,
  type FastWindow,
  moveWindowEnd,
  moveWindowStart,
  nudgeWindow,
  sameWindow,
  shiftWindow,
} from '../model/dial';
import { dialGrip, type Grip, touchMinutes } from '../model/dial-grip';
import { EAT_ICON_MIN, HOURS, LABEL_RADIUS, LABELS, TICK_RADIUS } from '../model/dial-marks';

type HandleProps = {
  edge: 'start' | 'end';
  label: string;
  time: string;
  /** Центр кружка на экране, px */
  x: number;
  y: number;
  held: boolean;
  onStep: (step: number) => void;
};

// Край дуги: тянется пальцем (жест ловит весь круг), экранному диктору — «больше» и «меньше».
// Кружок уже дуги и без тени: целиком лежит на ней, с цветной каймой вокруг, а не свисает с края
const Handle = ({ edge, label, time, x, y, held, onStep }: HandleProps) => (
  <View
    accessible
    accessibilityRole="adjustable"
    accessibilityLabel={label}
    accessibilityValue={{ text: time }}
    accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
    onAccessibilityAction={(event) => onStep(event.nativeEvent.actionName === 'increment' ? 1 : -1)}
    className={cn('bg-sb-paper absolute size-8 items-center justify-center rounded-full', held && 'scale-[1.15]')}
    style={{ left: x - 16, top: y - 16 }}
  >
    {/* Таймер — старт голода, флажок — цель. Приборов на краях нет: с ними цветная дуга читалась как время еды */}
    <Icon as={edge === 'start' ? Timer : Flag} strokeWidth={2.5} className="text-sb-fast size-[18px]" />
  </View>
);

type WindowDialProps = {
  value: FastWindow;
  onChange: (value: FastWindow) => void;
  className?: string;
};

// Круг суток, как «Сон» в будильнике: дуга — голод. Дугу тянут целиком, край — чтобы изменить длину.
// Экран под кругом прокручивается как обычно: жест включается, только если палец встал на дугу или край
export const WindowDial = ({ value, onChange, className }: WindowDialProps) => {
  const { colors } = useTheme();
  // Дуга рисуется в SVG — класс цвета туда не доходит
  const fastColor = useCSSVariable('--color-sb-fast');
  const [box, setBox] = useState(0);
  const [held, setHeld] = useState<Grip | null>(null);

  const start = toDayMinutes(value.start);
  const end = start + value.minutes;
  const hours = Math.floor(value.minutes / 60);
  const rest = value.minutes % 60;
  // Серый остаток круга — окно еды: значок приборов стоит посередине него, а не на краях цветной дуги
  const eatMinutes = MINUTES_IN_DAY - value.minutes;

  // Что под пальцем, решается в UI-потоке до активации жеста — туда значение и размер уходят через shared values
  const boxPx = useSharedValue(0);
  const startAt = useSharedValue(start);
  const length = useSharedValue(value.minutes);
  const grip = useSharedValue<Grip | null>(null);
  const engaged = useSharedValue(false);
  // Дуга едет от положения, в котором её взяли: шаги от текущего значения копили бы ошибку округления
  const grabbedAt = useSharedValue(0);
  const originStart = useSharedValue(start);
  const originLength = useSharedValue(value.minutes);

  useEffect(() => {
    boxPx.set(box);
    startAt.set(start);
    length.set(value.minutes);
  }, [box, start, value.minutes, boxPx, startAt, length]);

  const apply = (next: FastWindow) => {
    if (sameWindow(next, value)) return;
    haptic.step();
    onChange(next);
  };

  const move = (by: Grip, at: number, from: number, startWas: number, lengthWas: number) => {
    if (by === 'start') apply(moveWindowStart(value, at));
    else if (by === 'end') apply(moveWindowEnd(value, at));
    else apply(shiftWindow({ start: fromDayMinutes(startWas), minutes: lengthWas }, at - from));
  };

  // Активация вручную: Pan на весь круг забирал бы и прокрутку экрана. На касании решаем, взят ли край или дуга,
  // на первом движении — включаем жест или проваливаем его, и тогда касание достаётся прокрутке
  const pan = Gesture.Pan()
    .manualActivation(true)
    .onTouchesDown((event) => {
      'worklet';
      // Второй палец хват не меняет
      if (event.numberOfTouches !== 1) return;
      const touch = event.changedTouches[0];
      if (!touch) return;
      const next = dialGrip(touch.x, touch.y, boxPx.get(), startAt.get(), length.get());
      grip.set(next);
      engaged.set(false);
      if (!next) return;
      grabbedAt.set(touchMinutes(touch.x, touch.y, boxPx.get()));
      originStart.set(startAt.get());
      originLength.set(length.get());
      scheduleOnRN(setHeld, next);
    })
    .onTouchesMove((_event, manager) => {
      'worklet';
      if (engaged.get()) return;
      if (grip.get()) {
        engaged.set(true);
        manager.activate();
      } else {
        manager.fail();
      }
    })
    .onUpdate((event) => {
      'worklet';
      const by = grip.get();
      if (!by) return;
      const at = touchMinutes(event.x, event.y, boxPx.get());
      scheduleOnRN(move, by, at, grabbedAt.get(), originStart.get(), originLength.get());
    })
    .onTouchesUp(() => {
      'worklet';
      // Тап без движения жест не включал — onFinalize может не прийти, хват снимаем сами
      if (engaged.get() || !grip.get()) return;
      grip.set(null);
      scheduleOnRN(setHeld, null);
    })
    .onTouchesCancelled(() => {
      'worklet';
      if (engaged.get() || !grip.get()) return;
      grip.set(null);
      scheduleOnRN(setHeld, null);
    })
    .onFinalize(() => {
      'worklet';
      grip.set(null);
      engaged.set(false);
      scheduleOnRN(setHeld, null);
    });

  const scale = box / DIAL.size;
  const startPoint = dialPoint(start);
  const endPoint = dialPoint(end);
  const eatPoint = dialPoint(end + eatMinutes / 2);

  return (
    // Ограничение ширины — на обёртке: на одном View с aspect-square высота считалась по ширине до max-w,
    // квадрат выходил вытянутым, круг вставал по центру, а края и часы — от верха
    <View className={cn('w-full max-w-[320px] self-center', className)}>
      <GestureDetector gesture={pan}>
        <View
          collapsable={false}
          className="aspect-square w-full"
          onLayout={(event) => setBox(event.nativeEvent.layout.width)}
        >
          <Svg width="100%" height="100%" viewBox={`0 0 ${DIAL.size} ${DIAL.size}`}>
            <Circle
              cx={DIAL.center}
              cy={DIAL.center}
              r={DIAL.radius}
              fill="none"
              stroke={colors.ink}
              strokeOpacity={0.07}
              strokeWidth={DIAL.band}
            />
            {HOURS.map((hour) => {
              const major = hour % 6 === 0;
              const from = dialPoint(hour * 60, TICK_RADIUS);
              const to = dialPoint(hour * 60, TICK_RADIUS - (major ? 7 : 4));
              return (
                <Line
                  key={hour}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={colors.ink}
                  strokeOpacity={major ? 0.45 : 0.2}
                  strokeWidth={major ? 1.5 : 1}
                  strokeLinecap="round"
                />
              );
            })}
            <Path
              d={dialArc(start, value.minutes)}
              fill="none"
              stroke={fastColor === undefined ? colors.blue : String(fastColor)}
              strokeWidth={DIAL.band}
              strokeLinecap="round"
            />
          </Svg>

          {/* Всё поверх круга ставится по его размеру на экране — до первой раскладки его нет */}
          {box > 0 ? (
            <>
              {LABELS.map((hour) => {
                const point = dialPoint(hour * 60, LABEL_RADIUS);
                return (
                  <View
                    key={hour}
                    pointerEvents="none"
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                    className="absolute h-4 w-6 items-center justify-center"
                    style={{ left: point.x * scale - 12, top: point.y * scale - 8 }}
                  >
                    <Text size="2xs" medium className="text-sb-ink/50">
                      {hour}
                    </Text>
                  </View>
                );
              })}

              <View pointerEvents="none" className="absolute inset-0 items-center justify-center gap-1.5">
                {/* Плакатный межстрочный меньше кегля — iOS срезает верх цифр */}
                <Poster size="2xl" className="leading-[53px]">
                  {rest ? `${hours}:${String(rest).padStart(2, '0')}` : hours}
                  {rest ? null : <Unit className="text-[14px]"> ч</Unit>}
                </Poster>
                <Text size="xs" className="text-sb-ink/55">
                  без еды
                </Text>
              </View>

              {eatMinutes >= EAT_ICON_MIN ? (
                <View
                  pointerEvents="none"
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  className="absolute size-5 items-center justify-center"
                  style={{ left: eatPoint.x * scale - 10, top: eatPoint.y * scale - 10 }}
                >
                  <Icon as={Utensils} strokeWidth={2.2} className="text-sb-ink/55 size-[18px]" />
                </View>
              ) : null}

              <Handle
                edge="start"
                label="Начало голода: последняя еда"
                time={value.start}
                x={startPoint.x * scale}
                y={startPoint.y * scale}
                held={held === 'start'}
                onStep={(by) => apply(nudgeWindow(value, 'start', by))}
              />
              <Handle
                edge="end"
                label={`Конец голода: первая еда, ${formatFastDuration(value.minutes)}`}
                time={eatingStart(value.start, value.minutes)}
                x={endPoint.x * scale}
                y={endPoint.y * scale}
                held={held === 'end'}
                onStep={(by) => apply(nudgeWindow(value, 'end', by))}
              />
            </>
          ) : null}
        </View>
      </GestureDetector>
    </View>
  );
};
