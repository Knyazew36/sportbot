import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { format } from 'date-fns';

import {
  VACUUM_PREPARE_SECONDS,
  VACUUM_REST_SECONDS,
  type VacuumLevel,
  type VacuumPose,
} from '@sportbot/api/entities/vacuum';
import { newClientId } from '@sportbot/api/entities/workout';

import { useScreenFocused } from '@/shared/lib/hooks/use-screen-focused';
import { timerEndSignal } from '@/shared/lib/signal';
import { useProfile } from '@/shared/local/entities/profile';
import { useSaveVacuumSession } from '@/shared/local/entities/vacuum';

export type VacuumPhase = 'prepare' | 'hold' | 'rest' | 'done';

/** Кнопка, появившаяся на месте только что нажатой, это время не нажимается: иначе двойной тап нажал бы и её */
export const DOUBLE_TAP_MS = 1000;

const newSession = (level: VacuumLevel, pose: VacuumPose) => {
  const now = new Date();
  return {
    clientId: newClientId(),
    date: format(now, 'yyyy-MM-dd'),
    startedAt: now.toISOString(),
    level: level.level,
    pose,
    targetHolds: level.holds,
    targetSeconds: level.seconds,
  };
};

/** since — откуда считать время шага, shownAt — когда шаг появился на экране: после фона это разные моменты */
const newStep = (phase: VacuumPhase, since = Date.now()) => ({ phase, since, shownAt: Date.now() });

/**
 * Занятие: подготовка → удержание → отдых по подходам → итог. Время считается от отметок, а не по тикам:
 * свёрнутое приложение отсчёт не сбивает. Занятие сохраняется после каждого подхода целиком
 */
export const useVacuumRunFlow = (level: VacuumLevel, pose: VacuumPose, onEmptyFinish: () => void) => {
  const [session] = useState(() => newSession(level, pose));
  const [holds, setHolds] = useState<number[]>([]);
  const [step, setStep] = useState(() => newStep('prepare'));
  const [now, setNow] = useState(step.since);
  const save = useSaveVacuumSession();
  const { data: profile } = useProfile();
  const focused = useScreenFocused();

  const signal = () => {
    if (profile) timerEndSignal(profile);
  };

  const go = (phase: VacuumPhase, since?: number) => {
    setStep(newStep(phase, since));
    setNow(Date.now());
  };

  const record = (seconds: number) => {
    const next = [...holds, seconds];
    setHolds(next);
    save.mutate({ ...session, holds: next });
    return next.length;
  };

  const finishHold = (seconds: number, endedAt: number) => {
    signal();
    go(record(seconds) >= level.holds ? 'done' : 'rest', endedAt);
  };

  /** Сколько продержал к этой секунде: не длиннее цели, даже если приложение было свёрнуто */
  const held = () => Math.min(level.seconds, Math.floor((Date.now() - step.since) / 1000));

  const tick = () => {
    const current = Date.now();
    const elapsed = current - step.since;
    setNow(current);

    if (step.phase === 'prepare') {
      // Пока занятие не на экране (фон или поверх открыт другой), подход не начинаем: иначе он «пройдёт» сам
      const away = AppState.currentState === 'background' || AppState.currentState === 'inactive';
      if (away || !focused) return go('prepare');
      if (elapsed >= VACUUM_PREPARE_SECONDS * 1000) {
        signal();
        go('hold');
      }
    } else if (step.phase === 'hold') {
      if (elapsed >= level.seconds * 1000) finishHold(level.seconds, step.since + level.seconds * 1000);
    } else if (step.phase === 'rest' && elapsed >= VACUUM_REST_SECONDS * 1000) {
      signal();
      go('prepare');
    }
  };

  useEffect(() => {
    if (step.phase === 'done') return;
    const id = setInterval(tick, 200);
    // Таймеры в фоне замирают: на само возвращение подготовка начинается заново, остальное пересчитывается сразу
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active' && step.phase === 'prepare') go('prepare');
      else tick();
    });
    return () => {
      clearInterval(id);
      appState.remove();
    };
  });

  const duration = {
    prepare: VACUUM_PREPARE_SECONDS,
    hold: level.seconds,
    rest: VACUUM_REST_SECONDS,
    done: 0,
  }[step.phase];
  const elapsed = Math.min(duration, Math.max(0, (now - step.since) / 1000));

  return {
    phase: step.phase,
    holds,
    session,
    duration,
    elapsed,
    save: {
      isError: save.isError,
      retry: () => save.mutate({ ...session, holds }),
    },
    /** «Отпустил»: меньше секунды не подход — готовимся заново */
    release: () => {
      const seconds = held();
      if (seconds < 1) return go('prepare');
      finishHold(seconds, Date.now());
    },
    /** «Пропустить отдых» стоит на месте «Отпустил» */
    skipRest: () => {
      if (Date.now() - step.shownAt >= DOUBLE_TAP_MS) go('prepare');
    },
    /** «Закончить»: идущее удержание тоже засчитывается; без единого подхода записи и итога нет */
    finish: () => {
      const seconds = step.phase === 'hold' ? held() : 0;
      const total = seconds >= 1 ? record(seconds) : holds.length;
      if (!total) return onEmptyFinish();
      go('done');
    },
  };
};

export type VacuumRunFlow = ReturnType<typeof useVacuumRunFlow>;
