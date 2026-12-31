import { View } from 'react-native';
import { ArrowRight, Play, Plus } from 'lucide-react-native';

import { type DeadlineTimer, formatSeconds, useTimerClock } from '@/shared/lib/hooks/use-deadline-timer';
import { cn } from '@/shared/lib/utils';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { Ring } from '@/shared/ui/kit/Ring';
import { Clock, Text, Title } from '@/shared/ui/kit/Typography';
import { KeyButton } from '@/shared/ui/kit/KeyButton';
import { SoftButton } from '@/shared/ui/kit/SoftButton';
import { timerFontSize } from '@/shared/ui/kit/timer-size';

import { useFocusSizes } from '../model/use-focus-sizes';
import { FocusShell } from './FocusShell';
import { RestRays } from './RestRays';
import { TimeBumps, useTimeBumps } from './TimeBumps';
import { UnderClock } from './UnderClock';
import { NEXT_LABEL, type NextMode } from './WorkoutActions';

type FocusRestProps = {
  timer: DeadlineTimer;
  title: string;
  startedAt: string;
  nextSet: number;
  plannedSets: number;
  /** Отдых между кругами суперсета: табло считает круги */
  round: { letter: string; number: number; rounds: number } | null;
  /** Цель следующего подхода: «62,5 × 8»; null — подсказывать нечего */
  nextText: string | null;
  /** Отдых закончен или пропущен — сразу следующий подход */
  onToSet: () => void;
  /** К экрану упражнения: отдых сворачивается, таймер идёт и виден на кнопке отдыха */
  onClose: () => void;
  /** План по подходам выполнен — главная кнопка ведёт дальше, а не в лишний подход */
  planDone: boolean;
  next: NextMode | null;
  onNext: () => void;
};

// Сверх минуты — целыми минутами: «134 с назад» приходится пересчитывать в уме
const agoLabel = (seconds: number) => (seconds > 59 ? `${Math.floor(seconds / 60)} мин назад` : `${seconds} с назад`);

// Отдых между подходами: обратный отсчёт на весь экран, «+30 с», «К подходу»
export const FocusRest = ({
  timer,
  title,
  startedAt,
  nextSet,
  plannedSets,
  round,
  nextText,
  onToSet,
  onClose,
  planDone,
  next,
  onNext,
}: FocusRestProps) => {
  const sizes = useFocusSizes();
  const { colors } = useTheme();
  const { left, fraction, sweep } = useTimerClock(timer);
  const over = left <= 0;
  // Что ждёт после отдыха — второй строкой в главной кнопке
  const hint = round
    ? `суперсет ${round.letter}, круг ${round.number} из ${round.rounds}`
    : (nextText ?? undefined);
  // Впереди последний подход (или круг) плана — отдых перед ним провожаем лучами
  const lastAhead = !planDone && (round ? round.number === round.rounds : nextSet === plannedSets);
  // total растёт с каждым «+30 с», поэтому прошедшее считаем от него: видно, сколько отдыхали всего, с добавками
  const rested = Math.max(0, timer.total - left);
  const bumps = useTimeBumps();
  const time = formatSeconds(left);
  const addRest = () => {
    timer.add(30);
    bumps.bump();
  };

  return (
    <FocusShell
      lanes={over ? colors.ink : colors.restInk}
      title={title}
      startedAt={startedAt}
      // План выполнен — на табло сделанное «3/3», а не несуществующий четвёртый подход
      sets={
        round
          ? { number: round.number, done: round.number - 1, planned: round.rounds, unit: 'круг' }
          : { number: planDone ? nextSet - 1 : nextSet, done: nextSet - 1, planned: plannedSets }
      }
      actions={
        <>
          {planDone ? (
            <KeyButton
              tone={next === 'finish' ? 'mint' : 'blue'}
              size="xxl"
              icon={ArrowRight}
              onPress={next ? onNext : onClose}
            >
              {next ? NEXT_LABEL[next] : 'К упражнению'}
            </KeyButton>
          ) : (
            <KeyButton tone={over ? 'mint' : 'blue'} size="xxl" onPress={onToSet}>
              {round ? (over ? 'Начать круг' : 'К кругу') : over ? 'Начать подход' : 'К подходу'}
              {/* Что ждёт дальше — второй строкой той же подписи: View внутри Text в RN не работает */}
              {hint ? <Text size="lg">{`\n${hint}`}</Text> : null}
            </KeyButton>
          )}
          <View className="flex-row gap-2">
            {/* Дальше только завершение: продлевать отдых незачем, а вернуться может понадобиться —
                добить подход в другом упражнении */}
            {planDone && next === 'finish' ? (
              <SoftButton variant="quiet" size="lg" className="flex-1" onPress={onClose}>
                К упражнению
              </SoftButton>
            ) : (
              // Отдых окончен — добавить всё равно можно: таймер снова пойдёт от текущего момента
              <SoftButton variant="quiet" size="lg" icon={Plus} onPress={addRest}>
                30 с
              </SoftButton>
            )}
            {planDone ? (
              <SoftButton variant="quiet" size="lg" className="flex-1" icon={Plus} onPress={onToSet}>
                Ещё подход
              </SoftButton>
            ) : (
              <SoftButton variant="quiet" size="lg" className="flex-1" onPress={onClose}>
                К упражнению
              </SoftButton>
            )}
          </View>
        </>
      }
    >
      {/* Заголовок не пропадает по окончании, а высота у него постоянная: «Отдых окончен» длиннее, fit ужимает кегль,
          и без рамки по высоте кольцо съезжало бы вверх */}
      <View className="w-full justify-center" style={{ height: sizes.headline }}>
        <Title
          size="3xl"
          tone={over ? 'muted' : 'inherit'}
          numberOfLines={1}
          adjustsFontSizeToFit
          className={cn('w-full text-center', !over && 'text-rest-ink')}
        >
          {over ? 'Отдых окончен' : 'Отдых'}
        </Title>
      </View>
      <View className="items-center justify-center">
        <Ring value={fraction} sweep={sweep} size={sizes.timerRing} stroke={6} bar={colors.restInk} />
        {over && lastAhead && <RestRays size={sizes.timerRing} />}
        <View className="absolute inset-0 items-center justify-center">
          {over ? (
            // Подпись «с назад» висит под словом, не в потоке: иначе её появление сдвигает «Вперёд» вверх
            <View>
              <Title size="3xl">Вперёд</Title>
              <UnderClock className="mt-2 gap-1">
                <Text size="sm" tone="muted" className="tabular-nums">всего {formatSeconds(rested)}</Text>
                {-left > 1 && (
                  <Text size="sm" tone="muted" className="tabular-nums">
                    {agoLabel(-left)}
                  </Text>
                )}
              </UnderClock>
            </View>
          ) : (
            // Подпись под цифрами тоже вне потока, чтобы цифры стояли ровно по центру кольца
            <View>
              <TimeBumps {...bumps} label="+30 с" className="text-rest-ink" />
              <Clock fontSize={timerFontSize(time, sizes.countdown, sizes.timerRing * 0.8)}>{time}</Clock>
              <UnderClock className="mt-1">
                <Text size="sm" tone="muted" className="tabular-nums">
                  {formatSeconds(rested)} из {formatSeconds(timer.total)}
                </Text>
              </UnderClock>
            </View>
          )}
        </View>
      </View>
    </FocusShell>
  );
};
