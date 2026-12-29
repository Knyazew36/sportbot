import { useEffect, useState } from 'react';

import { local } from '../local';
import { storage } from '../storage';
import { useTick } from './use-tick';

/** pausedAt — момент паузы; на продолжении startedAt сдвигается на длину паузы, и она не идёт в зачёт */
type StopwatchState = { startedAt: number; pausedAt: number | null } | null;

const read = (key?: string): StopwatchState => {
  if (!key) return null;
  try {
    const raw = local.get(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === 'number') return parsed ? { startedAt: parsed, pausedAt: null } : null;
    return parsed as StopwatchState;
  } catch {
    return null;
  }
};

const write = (key: string | undefined, state: StopwatchState) => {
  if (!key) return;
  try {
    if (state === null) local.remove(key);
    else local.set(key, JSON.stringify(state));
  } catch {
    // хранилище недоступно — секундомер живёт до перезапуска
  }
};

const elapsedAt = (state: StopwatchState, now: number) =>
  state === null ? 0 : Math.max(0, (state.pausedAt ?? now) - state.startedAt);

const entryOf = (state: StopwatchState) => ({ state, at: Date.now() });

/**
 * Секундомер от момента старта, а не по тикам: свёрнутое приложение или погасший экран отсчёт не сбивают.
 * С storageKey переживает перезапуск, в том числе на паузе. Сам не тикает, чтобы экран не перерисовывался
 * каждые 250 мс: время берут через useElapsed там, где оно показано
 */
export const useStopwatch = ({ storageKey }: { storageKey?: string } = {}) => {
  const [{ state, at }, setEntry] = useState(() => entryOf(read(storageKey)));

  // Секундомер запускают и снаружи: кнопка «Начать» в уведомлении на экране блокировки
  useEffect(() => {
    if (!storageKey) return;
    const listener = storage.addOnValueChangedListener((changed) => {
      if (changed === storageKey) setEntry(entryOf(read(storageKey)));
    });
    return () => listener.remove();
  }, [storageKey]);

  const update = (next: StopwatchState) => {
    setEntry(entryOf(next));
    write(storageKey, next);
  };

  return {
    running: state !== null,
    paused: state?.pausedAt != null,
    pausedAt: state?.pausedAt ?? null,
    changedAt: at,
    snapshot: state,
    /** Секунды на этот момент — для записи подхода; на экране — useElapsed */
    elapsedNow: () => Math.floor(elapsedAt(state, Date.now()) / 1000),
    start: () => update({ startedAt: Date.now(), pausedAt: null }),
    pause: () => {
      if (state && state.pausedAt === null) update({ ...state, pausedAt: Date.now() });
    },
    resume: () => {
      if (state?.pausedAt != null) update({ startedAt: state.startedAt + Date.now() - state.pausedAt, pausedAt: null });
    },
    stop: () => update(null),
  };
};

export type Stopwatch = ReturnType<typeof useStopwatch>;

/** Ход секундомера для показа: перерисовывает только того, кто его вызвал */
export const useElapsed = ({ snapshot: state, changedAt }: Stopwatch) => {
  const now = useTick(state !== null && state.pausedAt === null, changedAt);
  const elapsedMs = elapsedAt(state, now);
  return { elapsed: Math.floor(elapsedMs / 1000), elapsedMs };
};
