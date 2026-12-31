import { View } from 'react-native';
import { ArrowRight, ClipboardPen, Flame, Plus, SkipForward, Timer } from 'lucide-react-native';

import { ROUTES } from '@/shared/config/routes';
import { type DeadlineTimer, formatSeconds } from '@/shared/lib/hooks/use-deadline-timer';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SoftButton, SoftLink } from '@/shared/ui/kit/SoftButton';
import { SoftStickyFooter } from '@/shared/ui/kit/SoftStickyFooter';

import { RunningKey } from './RunningKey';

export type NextMode = 'skip' | 'next' | 'finish';

type WorkoutActionsProps = {
  planDone: boolean;
  next: NextMode | null;
  nextPending: boolean;
  restSeconds: number | null;
  /** Свёрнутый отдых; null — отдыха нет или он открыт */
  rest?: DeadlineTimer | null;
  onRestOpen?: () => void;
  /** Свёрнутая разминка */
  warmup?: DeadlineTimer | null;
  onWarmupOpen?: () => void;
  round?: number | null;
  onRecordRound?: () => void;
  onStartSet: () => void;
  onRest: () => void;
  onNext: () => void;
};

export const NEXT_LABEL: Record<NextMode, string> = {
  skip: 'Следующее упражнение',
  next: 'Следующее упражнение',
  finish: 'Завершить тренировку',
};

// Низ экрана: одна главная клавиша (подход, разминка, отдых — одна и та же KeyButton, отличается тоном),
// остальное — тихие пилюли
export const WorkoutActions = ({
  planDone,
  next,
  nextPending,
  restSeconds,
  rest = null,
  round,
  onRecordRound,
  onStartSet,
  onRest,
  onRestOpen,
  warmup = null,
  onWarmupOpen,
  onNext,
}: WorkoutActionsProps) => {
  const superset = round !== undefined;

  // Свёрнутый отдых ещё идёт — вместо подхода клавиша отдыха с остатком, тап разворачивает его
  // Свёрнутый отдых ещё идёт — вместо подхода клавиша отдыха с остатком, тап разворачивает его
  const restBack = rest && !rest.over && onRestOpen && (
    <RunningKey tone="rest" icon={Timer} label="Отдых" timer={rest} accessibilityLabel="Вернуться к отдыху" onPress={onRestOpen} />
  );

  const restButton = rest === null && restSeconds !== null && (
    <SoftButton variant="rest" size="lg" icon={Timer} onPress={onRest} accessibilityLabel="Начать отдых">
      Отдых {formatSeconds(restSeconds)}
    </SoftButton>
  );

  const warmupBack = warmup && onWarmupOpen && (
    <RunningKey
      tone="warmup"
      icon={Flame}
      label="Разминка"
      timer={warmup}
      accessibilityLabel="Вернуться к разминке"
      onPress={onWarmupOpen}
    />
  );

  const start = superset ? (
    round !== null && (
      <View className="gap-2">
        <View className="flex-row items-stretch gap-2">
          <View className="min-w-0 flex-1">
            {restBack || (
              <KeyButton tone="blue" onPress={onStartSet}>
                Начать круг {round}
              </KeyButton>
            )}
          </View>
          {/* Круг без секундомера — запасной путь: квадратная кнопка рядом с клавишей */}
          <SoftButton
            variant="quiet"
            size="icon"
            className="rounded-key size-16"
            icon={ClipboardPen}
            accessibilityLabel="Записать круг без секундомера"
            onPress={onRecordRound}
          />
        </View>
        {restButton}
      </View>
    )
  ) : (
    <View className="gap-2">
      {restBack ||
        (planDone ? (
          <SoftButton variant="quiet" size="lg" icon={Plus} onPress={onStartSet}>
            Ещё подход
          </SoftButton>
        ) : (
          <KeyButton tone="blue" onPress={onStartSet}>
            Начать подход
          </KeyButton>
        ))}
      {restButton}
    </View>
  );

  const forward =
    next &&
    (planDone || next === 'finish' ? (
      <KeyButton
        tone={next === 'finish' ? 'mint' : 'contrast'}
        icon={next === 'skip' ? SkipForward : ArrowRight}
        onPress={onNext}
        disabled={nextPending}
      >
        {NEXT_LABEL[next]}
      </KeyButton>
    ) : (
      <SoftButton variant="quiet" size="lg" iconRight={next === 'skip' ? SkipForward : ArrowRight} onPress={onNext} disabled={nextPending}>
        {NEXT_LABEL[next]}
      </SoftButton>
    ));

  const more = next === 'finish' && (
    <SoftLink to={ROUTES.WORKOUT_ADD} variant="quiet" size="lg" icon={Plus}>
      Ещё упражнение
    </SoftLink>
  );

  return (
    <SoftStickyFooter>
      {planDone ? forward : start}
      {!planDone && warmupBack}
      {planDone ? start : forward}
      {planDone && warmupBack}
      {more}
    </SoftStickyFooter>
  );
};
