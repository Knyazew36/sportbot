import { useCallback, useEffect, useRef, useState } from 'react';

import { local } from '../local';
import { storage } from '../storage';
import { useTick } from './use-tick';

export type TimerState =
  | { status: 'idle' }
  | { status: 'running'; endsAt: number; total: number }
  | { status: 'paused'; left: number; total: number };

export const readTimer = (key?: string): TimerState => {
  if (!key) return { status: 'idle' };
  try {
    const raw = local.get(key);
    return raw ? (JSON.parse(raw) as TimerState) : { status: 'idle' };
  } catch {
    return { status: 'idle' };
  }
};

export const writeTimer = (key: string | undefined, state: TimerState) => {
  if (!key) return;
  try {
    if (state.status === 'idle') local.remove(key);
    else local.set(key, JSON.stringify(state));
  } catch {
    // хранилище недоступно — таймер живёт до перезапуска
  }
};

/**
 * Прибавить время идущему отсчёту: от конца или от момента at, если время уже вышло.
 * Пересиженное идёт в total, иначе кольцо прыгнуло бы назад. Не идёт — без изменений
 */
export const addToTimer = (state: TimerState, seconds: number, at: number): TimerState => {
  if (state.status !== 'running') return state;
  const overdue = Math.max(0, Math.round((at - state.endsAt) / 1000));
  return { ...state, endsAt: Math.max(state.endsAt, at) + seconds * 1000, total: state.total + overdue + seconds };
};

const entryOf = (state: TimerState) => ({ state, at: Date.now() });

type Options = {
  /** Ключ хранилища: таймер переживает сворачивание и перезапуск */
  storageKey?: string;
  /** Сработает один раз, когда время вышло при открытом приложении */
  onEnd?: () => void;
};

/**
 * Таймер от момента старта, а не по тикам: свёрнутое приложение или погасший экран
 * отсчёт не сбивают. Сам не тикает, чтобы экран не перерисовывался каждые 250 мс:
 * секунды берут через useTimerClock там, где они показаны
 */
export const useDeadlineTimer = ({ storageKey, onEnd }: Options = {}) => {
  // at — когда состояние сменили: от него часы считают остаток до своего первого тика
  const [{ state, at }, setEntry] = useState(() => entryOf(readTimer(storageKey)));
  const [readKey, setReadKey] = useState(storageKey);
  if (readKey !== storageKey) {
    setReadKey(storageKey);
    setEntry(entryOf(readTimer(storageKey)));
  }
  // Отсчёт, время которого вышло уже на глазах
  const [ended, setEnded] = useState<TimerState | null>(null);
  const endedRef = useRef(false);
  const onEndRef = useRef(onEnd);
  useEffect(() => {
    onEndRef.current = onEnd;
  }, [onEnd]);

  // Таймер меняют и снаружи: кнопки «+30 с» и «Пропустить» в уведомлении на экране блокировки
  useEffect(() => {
    if (!storageKey) return;
    const listener = storage.addOnValueChangedListener((changed) => {
      if (changed !== storageKey) return;
      endedRef.current = false;
      setEntry(entryOf(readTimer(storageKey)));
    });
    return () => listener.remove();
  }, [storageKey]);

  const update = useCallback(
    (next: TimerState) => {
      endedRef.current = false;
      setEntry(entryOf(next));
      writeTimer(storageKey, next);
    },
    [storageKey],
  );

  useEffect(() => {
    if (state.status !== 'running') return;
    const id = setTimeout(
      () => {
        setEnded(state);
        if (endedRef.current) return;
        endedRef.current = true;
        onEndRef.current?.();
      },
      Math.max(0, state.endsAt - Date.now()),
    );
    return () => clearTimeout(id);
  }, [state]);

  return {
    status: state.status,
    /** Конец отсчёта, мс; null — отсчёт не идёт */
    endsAt: state.status === 'running' ? state.endsAt : null,
    /** Отсчёт идёт, а время уже вышло */
    over: state.status === 'running' && (ended === state || state.endsAt <= at),
    total: state.status === 'idle' ? 0 : state.total,
    changedAt: at,
    /** Состояние целиком: снять перед остановкой, чтобы потом вернуть через restore */
    snapshot: state,
    // Время вышло, пока таймер был снят: сигнал конца уже не к месту, повторно onEnd не зовём
    restore: (saved: TimerState) => {
      update(saved);
      endedRef.current = saved.status === 'running' && saved.endsAt <= Date.now();
    },
    start: (seconds: number) => update({ status: 'running', endsAt: Date.now() + seconds * 1000, total: seconds }),
    add: (seconds: number) => {
      if (state.status === 'running') update(addToTimer(state, seconds, Date.now()));
    },
    pause: () => {
      // Остаток с долями секунды: целые сдвигали бы кольцо на паузе назад
      if (state.status === 'running')
        update({ status: 'paused', left: Math.max(0, (state.endsAt - Date.now()) / 1000), total: state.total });
    },
    resume: () => {
      if (state.status === 'paused')
        update({ status: 'running', endsAt: Date.now() + state.left * 1000, total: state.total });
    },
    stop: () => update({ status: 'idle' }),
  };
};

export type DeadlineTimer = ReturnType<typeof useDeadlineTimer>;

/** Ход таймера для показа: перерисовывает только того, кто его вызвал. left < 0 — время вышло столько секунд назад */
export const useTimerClock = ({ snapshot: state, changedAt }: DeadlineTimer) => {
  const now = useTick(state.status === 'running', changedAt);
  if (state.status === 'running') {
    const ms = state.endsAt - now;
    return {
      left: Math.ceil(ms / 1000),
      fraction: Math.min(1, Math.max(0, ms / (state.total * 1000))),
      /** Ход кольца Ring, пока отсчёт идёт: к нулю ровно к концу */
      sweep: { to: 0, ms: Math.max(0, ms) },
    };
  }
  if (state.status === 'paused')
    return { left: Math.ceil(state.left), fraction: state.total ? state.left / state.total : 0, sweep: undefined };
  return { left: 0, fraction: 0, sweep: undefined };
};

/** «02:15» */
export const formatSeconds = (seconds: number) => {
  const s = Math.max(0, seconds);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};
