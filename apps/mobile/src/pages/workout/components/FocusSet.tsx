import { useEffect, useRef } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { Check, Pause, Play, TimerReset, X } from 'lucide-react-native';

import { type Measure, rangeText } from '@sportbot/api/lib/measure';
import { formatSeconds } from '@/shared/lib/hooks/use-deadline-timer';
import type { useStopwatch } from '@/shared/lib/hooks/use-stopwatch';
import { cn } from '@/shared/lib/utils';
import { haptic } from '@/shared/lib/haptics';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { timerFontSize } from '@/shared/ui/kit/timer-size';
import { Icon } from '@/shared/ui/kit/Icon';
import { Clock, Text, Title } from '@/shared/ui/kit/Typography';
import { Ring } from '@/shared/ui/kit/Ring';

import { useFocusSizes } from '../model/use-focus-sizes';
import { FocusShell } from './FocusShell';

type FocusSetProps = {
  stopwatch: ReturnType<typeof useStopwatch>;
  title: string;
  startedAt: string;
  setNumber: number;
  plannedSets: number;
  /** Подход закончен — открыть ввод веса и повторов */
  onDone: () => void;
  /** Запустил по ошибке — выйти, ничего не записывая */
  onCancel: () => void;
  /** Упражнение на время: план в секундах. Нижняя граница — сигнал «цель есть» */
  target?: { min: number; max: number; measure: Measure };
  /** Сигнал, когда время дошло до нижней границы цели: звук и вибрация из настроек */
  onTarget?: () => void;
};

// Идёт подход: секундомер на весь экран. Пауза — если отвлекли посреди подхода, её время в подход не идёт
export const FocusSet = ({ stopwatch, title, startedAt, setNumber, plannedSets, onDone, onCancel, target, onTarget }: FocusSetProps) => {
  const sizes = useFocusSizes();
  const { width } = useWindowDimensions();
  // Сигнал один раз за подход: «Сначала» обнуляет секундомер — сигнал снова ждёт цели
  const signalled = useRef(false);
  const reached = !!target && stopwatch.elapsed >= target.min;
  useEffect(() => {
    if (!target) return;
    if (!reached) {
      signalled.current = false;
      return;
    }
    if (signalled.current) return;
    signalled.current = true;
    onTarget?.();
  }, [reached, target, onTarget]);

  const ring = sizes.pauseButton;
  // Кнопка паузы внутри кольца с отступом 14% от стороны — inset-[14%] фронта
  const inset = Math.round(ring * 0.14);
  const paused = stopwatch.paused;
  const time = formatSeconds(stopwatch.elapsed);

  return (
    <FocusShell
      title={title}
      startedAt={startedAt}
      sets={{ number: setNumber, done: setNumber - 1, planned: plannedSets }}
      dim={paused}
      actions={
        <>
          <KeyButton tone="mint" size="xxl" icon={Check} onPress={onDone}>
            Закончил подход
          </KeyButton>
          <View className="flex-row gap-2">
            <SoftButton variant="paper" size="lg" className="flex-1" icon={TimerReset} onPress={stopwatch.start}>
              Сначала
            </SoftButton>
            <SoftButton variant="paper" size="lg" className="flex-1" icon={X} onPress={onCancel}>
              Отменить
            </SoftButton>
          </View>
        </>
      }
    >
      <Clock fontSize={timerFontSize(time, sizes.setClock, width - 40)} className={cn(paused && 'opacity-10')}>
        {time}
      </Clock>
      {target && (
        <Text size="sm" tone={reached ? 'primary' : 'muted'} className={cn(paused && 'opacity-10')}>
          {reached ? 'цель есть' : 'цель'}, {rangeText(target.measure, target.min, target.max)}
        </Text>
      )}
      {/* Кольцо делает оборот за минуту — как секундная стрелка; в центре пауза, палец и взгляд в одной точке */}
      <View style={{ width: ring, height: ring }}>
        <Ring
          // Новая минута — новое кольцо: иначе переход с почти полного на пустое крутил бы его назад
          key={Math.floor(stopwatch.elapsedMs / 60_000)}
          value={(stopwatch.elapsedMs % 60_000) / 60_000}
          size={ring}
          stroke={5}
          // Идёт — дуга сама доезжает до конца минуты; на паузе стоит
          sweep={paused ? undefined : { to: 1, ms: 60_000 - (stopwatch.elapsedMs % 60_000) }}
        />
        <Pressable
          onPress={() => {
            haptic.tap();
            if (paused) stopwatch.resume();
            else stopwatch.pause();
          }}
          accessibilityRole="button"
          accessibilityLabel={paused ? 'Продолжить подход' : 'Поставить подход на паузу'}
          style={{ position: 'absolute', top: inset, left: inset, right: inset, bottom: inset }}
          className={cn('items-center justify-center rounded-full active:scale-95', paused ? 'bg-rest' : 'bg-sb-ink')}
        >
          {/* Цвет явно: в RN он не наследуется от круга, и подпись выходила цвета самого круга */}
          <Icon
            as={paused ? Play : Pause}
            className={cn('size-7', paused ? 'text-black' : 'text-background')}
            fill="currentColor"
          />
          <Title size="sm" className={cn('mt-1.5', paused ? 'text-black' : 'text-background')}>
            {paused ? 'дальше' : 'пауза'}
          </Title>
        </Pressable>
      </View>
    </FocusShell>
  );
};
