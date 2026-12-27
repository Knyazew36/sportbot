import { useEffect, useRef } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
  ZoomIn,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
import { Check, Pause, Play, TimerReset, X } from 'lucide-react-native';

import { type SupersetRound, supersetLabels } from '@sportbot/api/entities/workout';
import { isTimed, type Measure, rangeText } from '@sportbot/api/lib/measure';
import { formatSeconds } from '@/shared/lib/hooks/use-deadline-timer';
import type { useStopwatch } from '@/shared/lib/hooks/use-stopwatch';
import { cn } from '@/shared/lib/utils';
import { haptic } from '@/shared/lib/haptics';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SLIDE } from '@/shared/ui/kit/motion';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { timerFontSize } from '@/shared/ui/kit/timer-size';
import { Icon } from '@/shared/ui/kit/Icon';
import { Clock, Text, Title } from '@/shared/ui/kit/Typography';
import { Num } from '@/widgets/workout/Num';

import { useFocusSizes } from '../model/use-focus-sizes';
import { FocusShell } from './FocusShell';

type FocusRoundProps = {
  stopwatch: ReturnType<typeof useStopwatch>;
  round: SupersetRound;
  startedAt: string;
  /** Меняется в момент «Закончил круг» — список круга вспыхивает */
  burstKey?: number;
  onFinish: () => void;
  onRestart: () => void;
  onCancel: () => void;
};

// План строки круга: «8–12 повт.»; у упражнения на время — «30–60 с»
const repsText = (min: number, max: number, measure: Measure) =>
  isTimed(measure) ? rangeText(measure, min, max) : `${rangeText('REPS', min, max)} повт.`;

// Круг суперсета на весь экран: упражнения идут подряд без телефона в руках, поэтому круг виден целиком,
// а нажатие одно — в конце. Ввод — одной шторкой после круга
export const FocusRound = ({ stopwatch, round, startedAt, burstKey, onFinish, onRestart, onCancel }: FocusRoundProps) => {
  const sizes = useFocusSizes();
  const { width } = useWindowDimensions();
  const time = formatSeconds(stopwatch.elapsed);
  const still = useReducedMotion();
  const labels = supersetLabels(round.members);
  const label = (id: number) => labels[round.members.findIndex((e) => e.id === id)]!;
  const paused = stopwatch.paused;

  // Вспышка круга: короткий удар масштабом, без неё закрытие круга теряется. brightness в RN нет — только масштаб
  const scale = useSharedValue(1);
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (still || burstKey === undefined) return;
    scale.set(withSequence(withTiming(1.04, { duration: 0 }), withTiming(1, { ...SLIDE, duration: 240 })));
  }, [burstKey, scale, still]);
  const burst = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const togglePause = () => {
    haptic.tap();
    if (paused) stopwatch.resume();
    else stopwatch.pause();
  };

  return (
    <FocusShell
      running={!paused}
      startedAt={startedAt}
      sets={{ number: round.number, done: round.number - 1, planned: round.rounds, unit: 'круг' }}
      // На паузе гасим всё, кроме кнопки «дальше» посередине — как у обычного подхода
      dim={paused}
      overlay={
        paused && (
          <Animated.View entering={still ? FadeIn.duration(180) : ZoomIn.duration(180)} exiting={FadeOut.duration(180)}>
            <Pressable
              onPress={togglePause}
              accessibilityRole="button"
              accessibilityLabel="Продолжить круг"
              style={{ width: sizes.pauseButton, height: sizes.pauseButton }}
              className="bg-rest items-center justify-center rounded-full active:scale-95"
            >
              <Icon as={Play} className="size-7 text-black" fill="currentColor" />
              <Title size="sm" className="mt-1.5 text-black">
                дальше
              </Title>
            </Pressable>
          </Animated.View>
        )
      }
      actions={
        <>
          <KeyButton tone="mint" size="xl" icon={Check} onPress={onFinish}>
            Закончил круг
          </KeyButton>
          <View className="flex-row gap-2">
            <SoftButton
              variant={paused ? 'rest' : 'paper'}
              size="lg"
              className="flex-1 px-2"
              icon={paused ? Play : Pause}
              onPress={togglePause}
              accessibilityLabel={paused ? 'Продолжить круг' : 'Поставить круг на паузу'}
            >
              {paused ? 'Дальше' : 'Пауза'}
            </SoftButton>
            <SoftButton variant="paper" size="lg" className="flex-1 px-2" icon={TimerReset} onPress={onRestart}>
              Сначала
            </SoftButton>
            {/* Отмена сбрасывает весь круг: ввода ещё не было, записывать нечего */}
            <SoftButton variant="paper" size="lg" className="flex-1 px-2" icon={X} onPress={onCancel}>
              Отмена
            </SoftButton>
          </View>
        </>
      }
    >
      <Clock fontSize={timerFontSize(time, sizes.roundClock, width - 40)} className={cn(paused && 'opacity-50')}>
        {time}
      </Clock>
      {/* Весь круг списком: взгляд на экран между упражнениями — и видно, что дальше и сколько повторов */}
      <Animated.View style={burst} className="bg-sb-sheet rounded-tile w-full px-4 py-1">
        {round.round.map((e) => (
          <View key={e.id} className="flex-row items-center gap-3 py-2.5">
            <Num size="xs" tone="primary" className="w-7 shrink-0">
              {label(e.id)}
            </Num>
            <Text size="md" className="min-w-0 flex-1" numberOfLines={1}>
              {e.name}
            </Text>
            <Num size="xs" numeric className="shrink-0">
              {repsText(e.repsMin, e.repsMax, e.measure)}
            </Num>
          </View>
        ))}
      </Animated.View>
    </FocusShell>
  );
};
