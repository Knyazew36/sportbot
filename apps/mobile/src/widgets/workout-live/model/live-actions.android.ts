import { AppState } from 'react-native';

import { addToTimer, readTimer, writeTimer } from '@/shared/lib/hooks/use-deadline-timer';
import { local } from '@/shared/lib/local';
import { restBeforeSetKey, restTimerKey, roundActiveKey, stopwatchKey } from '@/shared/lib/workout-keys';

import { consumeLiveActions, type LiveAction, WorkoutLive } from './native-module';

/** Секунд за нажатие «+30 с» — столько же прибавляет кнопка на экране отдыха */
const ADD_SECONDS = 30;

// «Начать» — как startSet экрана тренировки: отдых запоминается для записи и отмены, секундомер идёт с нажатия
const start = ({ type, workoutId, at }: LiveAction) => {
  // Подход уже идёт — начали в приложении, пока нажатие ждало очереди
  if (local.get(stopwatchKey(workoutId)) !== null) return;
  const key = restTimerKey(workoutId);
  writeTimer(restBeforeSetKey(workoutId), readTimer(key));
  writeTimer(key, { status: 'idle' });
  if (type === 'startRound') local.set(roundActiveKey(workoutId), '1');
  local.set(stopwatchKey(workoutId), JSON.stringify({ startedAt: at, pausedAt: null }));
};

// Тот же таймер отдыха, что на экране тренировки: «Пропустить» — как timer.stop(), «+30 с» — как timer.add(30)
const apply = (action: LiveAction) => {
  const key = restTimerKey(action.workoutId);
  if (action.type === 'skip') writeTimer(key, { status: 'idle' });
  else if (action.type === 'add') writeTimer(key, addToTimer(readTimer(key), ADD_SECONDS, action.at));
  else start(action);
};

const drain = () => consumeLiveActions().forEach(apply);

/**
 * Применяет к таймеру отдыха нажатия кнопок уведомления: сразу, если приложение живо,
 * иначе при запуске и возврате из фона. Возвращает отписку
 */
export const watchLiveActions = () => {
  drain();
  const native = WorkoutLive?.addListener('onAction', drain);
  const appState = AppState.addEventListener('change', (next) => {
    if (next === 'active') drain();
  });
  return () => {
    native?.remove();
    appState.remove();
  };
};
