import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

import { useDeadlineTimer, useTimerClock } from '@/shared/lib/hooks/use-deadline-timer';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';
import { SoftTimerButton } from '@/shared/ui/kit/SoftTimerButton';
import { Text } from '@/shared/ui/kit/Typography';

type SideAction = { label: string; icon: LucideIcon; onPress: () => void; disabled?: boolean };

type HoldControlsProps = {
  holdSeconds: number;
  /** Для растяжки «на каждую сторону» — какая сторона сейчас; иначе подпись стороны не показывается */
  side?: 1 | 2;
  back: SideAction;
  next: SideAction;
  /** Время удержания вышло — один раз: звук и вибрация. Дальше человек переходит сам */
  onEnd?: () => void;
  /** Отсчёт сразу, без нажатия: «Попробовать" в карточке растяжки — человек уже нажал старт */
  autoStart?: boolean;
};

// Боковая кнопка: иконка над подписью — в одну строку кнопки не помещались по бокам от таймера
const SIDE_BUTTON = 'rounded-inner h-14 flex-col gap-0.5 px-3';

// Низ экрана удержания растяжки: таймер вокруг кнопки паузы и два перехода по бокам.
// В заминке отсчёт ждёт нажатия: сначала прочитать, как встать, и только потом держать
export const HoldControls = ({ holdSeconds, side, back, next, onEnd, autoStart = false }: HoldControlsProps) => {
  // Отсчёт от отметки времени: на паузе кольцо замирает ровно там, где стояло
  const timer = useDeadlineTimer({ onEnd });
  const { left } = useTimerClock(timer);
  const started = timer.status !== 'idle';
  const paused = timer.status !== 'running';
  const over = timer.over;

  // «Попробовать» в карточке растяжки: человек уже нажал старт
  const autoStarted = useRef(false);
  useEffect(() => {
    if (!autoStart || autoStarted.current) return;
    autoStarted.current = true;
    timer.start(holdSeconds);
  }, [autoStart, holdSeconds, timer]);

  const toggle = () => {
    if (timer.status === 'idle') timer.start(holdSeconds);
    else if (timer.status === 'running') timer.pause();
    else timer.resume();
  };

  return (
    <SoftStickyFooter className="gap-1">
      <View className="flex-row items-baseline justify-center gap-2">
        <Text size="sm" medium={over || !started} className={over || !started ? 'text-sb-blue' : 'text-sb-ink/55'}>
          {over ? 'готово' : !started ? 'жми старт' : paused ? 'пауза' : 'держи'}
        </Text>
        {side && (
          <Text size="sm" className="text-sb-blue">
            {side === 1 ? 'правая сторона' : 'левая сторона'}
          </Text>
        )}
      </View>
      <View className="flex-row items-center justify-between gap-3">
        <SoftButton size="sm" icon={back.icon} onPress={back.onPress} disabled={back.disabled} className={SIDE_BUTTON}>
          {back.label}
        </SoftButton>
        <SoftTimerButton left={started ? left : holdSeconds} total={holdSeconds} paused={paused} onToggle={toggle} />
        {/* Когда время вышло, переход дальше становится главным действием */}
        <SoftButton
          variant={over ? 'primary' : 'outline'}
          size="sm"
          icon={next.icon}
          onPress={next.onPress}
          className={SIDE_BUTTON}
        >
          {next.label}
        </SoftButton>
      </View>
    </SoftStickyFooter>
  );
};
