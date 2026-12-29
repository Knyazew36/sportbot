import type { ReactNode } from 'react';
import { Platform } from 'react-native';
import { router, usePathname, type Href } from 'expo-router';

import { useCurrentWorkout, useQueuedWorkout } from '@/shared/local/entities/workout';

import { ROUTES } from '@/shared/config/routes';

import { restTimerKey, stopwatchKey, warmupTimerKey } from '@/shared/lib/workout-keys';
import { readTimer } from '@/shared/lib/hooks/use-deadline-timer';
import { useWorkoutLive } from '@/widgets/workout-live/model/use-workout-live';

import { type LivePhase } from './constants';
import { LiveWorkoutBar } from './LiveWorkoutBar';
import { useStopwatchPaused, useTimerRunning } from './use-timer-running';
import { returnToWorkoutFocus, useWorkoutScreenHidden } from './workout-screen-bar';

// Полоса одна на всё приложение и висит над стеком: при переходах между экранами она не монтируется заново
// и не выезжает повторно, а просто светится на месте. Под открытым фокусом тренировки её прячем
export const CurrentWorkoutBar = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const current = useCurrentWorkout();
  const { workout, finishing } = useQueuedWorkout(current.data?.workout);
  const screenHidden = useWorkoutScreenHidden();
  // Завершение ждёт сети: возвращаться уже не к чему
  const live = workout && !finishing ? workout : null;
  const resting = useTimerRunning(live ? restTimerKey(live.id) : undefined);
  const warmupRunning = useTimerRunning(live ? warmupTimerKey(live.id) : undefined);
  const paused = useStopwatchPaused(live ? stopwatchKey(live.id) : undefined);
  // Таймер мог остаться в хранилище, когда разминку уже закрыл сервер или первый подход
  const warmingUp = warmupRunning && live && !live.warmupFinishedAt && !live.exercises.some((e) => e.sets.length);
  // Отдых вышел, а секундомер ещё стоит: это уже «пора», а не пауза
  const stopped = paused && live && readTimer(restTimerKey(live.id)).status === 'idle';
  const phase: LivePhase = resting || stopped ? 'rest' : warmingUp ? 'warmup' : 'work';
  // Пока запрос не ответил, не знаем, идёт ли тренировка: не снимаем экран блокировки зря
  useWorkoutLive(current.data ? live : undefined);
  const onWorkout = pathname.startsWith(ROUTES.WORKOUT);

  return (
    <LiveWorkoutBar
      visible={Boolean(live) && !(onWorkout && screenHidden)}
      // На iOS тренировка — нативная модалка поверх полосы, а статус-бар у них общий
      covered={Platform.OS === 'ios' && onWorkout}
      phase={phase}
      label={live?.complexName}
      onReturn={() => (onWorkout ? returnToWorkoutFocus() : router.push(ROUTES.WORKOUT as Href))}
    >
      {children}
    </LiveWorkoutBar>
  );
};
