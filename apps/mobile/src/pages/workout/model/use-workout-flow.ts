import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'expo-router';

import { currentItem, type SetTiming, supersetDoneWith, supersetLabels, supersetRound, type Workout, type WorkoutItem } from '@sportbot/api/entities/workout';
import { useDiscardWorkout, useFinishWorkout, useQueuedWorkout, useWarmupFinish } from '@/shared/local/entities/workout';
import { ROUTES } from '@/shared/config/routes';
import { readTimer, useDeadlineTimer, writeTimer } from '@/shared/lib/hooks/use-deadline-timer';
import { useStopwatch } from '@/shared/lib/hooks/use-stopwatch';
import { local } from '@/shared/lib/local';
import { haptic } from '@/shared/lib/haptics';
import { timerEndSignal } from '@/shared/lib/signal';
import { storage } from '@/shared/lib/storage';
import * as keys from '@/shared/lib/workout-keys';

import type { EditingSet } from '@/widgets/workout/EditSetSheet';

import type { NextMode } from '../components/WorkoutActions';

/** Флаг в хранилище: переживает уход с экрана и перезапуск */
const useStoredFlag = (key: string) => {
  const [value, setValue] = useState(() => local.get(key) !== null);
  // Флаг круга ставит и кнопка «Начать» в уведомлении
  useEffect(() => {
    const listener = storage.addOnValueChangedListener((changed) => {
      if (changed === key) setValue(local.get(key) !== null);
    });
    return () => listener.remove();
  }, [key]);
  const set = (next: boolean) => {
    setValue(next);
    if (next) local.set(key, '1');
    else local.remove(key);
  };
  return [value, set] as const;
};

/**
 * Логика экрана идущей тренировки: какое упражнение на экране, разминка, подход, круг суперсета,
 * отдых и завершение. Без разметки — экран только показывает состояние и вызывает действия.
 * active = null — в тренировке нет упражнений
 */
export const useWorkoutFlow = (saved: Workout) => {
  const router = useRouter();
  const { workout, finishing } = useQueuedWorkout(saved);
  const finish = useFinishWorkout();
  const discard = useDiscardWorkout();
  const { settings } = workout;

  const pickedKey = keys.pickedKey(saved.id);
  const [pickedId, setPickedIdState] = useState<number | null>(() => Number(local.get(pickedKey)) || null);
  const setPickedId = (id: number) => {
    setPickedIdState(id);
    local.set(pickedKey, String(id));
  };

  const [previewId, setPreviewId] = useState<number | null>(null);
  const [editing, setEditing] = useState<EditingSet | null>(null);
  const [entryOpen, setEntryOpen] = useState(false);
  const [restHidden, setRestHidden] = useState(false);
  const timer = useDeadlineTimer({
    storageKey: keys.restTimerKey(workout.id),
    onEnd: () => timerEndSignal(settings),
  });
  const stopwatch = useStopwatch({ storageKey: keys.stopwatchKey(workout.id) });
  // Отдых перед идущим подходом: таймер на старте подхода останавливается, а его план нужен при записи,
  // а сам отдых — при отмене подхода
  const restBeforeSetKey = keys.restBeforeSetKey(workout.id);
  const [roundActive, setRoundActive] = useStoredFlag(keys.roundActiveKey(workout.id));
  const [entryFor, setEntryFor] = useState<number | null>(null);
  const [roundOpen, setRoundOpen] = useState(false);
  const warmupKey = keys.warmupDoneKey(workout.id);
  const [warmupEnded, setWarmupEnded] = useState(() => local.get(warmupKey) !== null);
  const warmupHiddenKey = keys.warmupHiddenKey(workout.id);
  const [warmupHidden, setWarmupHidden] = useStoredFlag(warmupHiddenKey);
  const warmupFinish = useWarmupFinish();
  const warmupTimer = useDeadlineTimer({
    storageKey: keys.warmupTimerKey(workout.id),
    onEnd: () => timerEndSignal(settings),
  });
  const warmupMinutes =
    workout.warmupMinutes && !workout.warmupFinishedAt && !warmupEnded && !workout.exercises.some((e) => e.sets.length)
      ? workout.warmupMinutes
      : null;
  const { status: warmupStatus, start: startWarmup } = warmupTimer;

  useEffect(() => {
    if (!warmupMinutes || warmupStatus !== 'idle') return;
    const passed = Math.floor((Date.now() - Date.parse(workout.startedAt)) / 1000);
    startWarmup(Math.max(1, warmupMinutes * 60 - passed));
  }, [warmupMinutes, warmupStatus, startWarmup, workout.startedAt]);

  const [stamp, setStamp] = useState<string | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const stampTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(stampTimer.current), []);
  const flashStamp = (text: string) => {
    clearTimeout(stampTimer.current);
    setStamp(text);
    stampTimer.current = setTimeout(() => setStamp(null), 900);
  };

  const items = workout.exercises;
  const item = items.find((e) => e.id === pickedId) ?? currentItem(items);
  const doneCount = items.filter((e) => e.done).length;
  const allDone = items.length > 0 && doneCount === items.length;
  // Не доведено до плана: упражнение без подходов или с подходов меньше запланированного
  const unfinished = items.filter((e) => !e.done || e.sets.length < e.plannedSets).length;
  // Окно ухода с тренировки: завершить, свернуть или продолжить
  const [leaving, setLeaving] = useState(false);

  const clearLocal = () => {
    timer.stop();
    stopwatch.stop();
    local.remove(restBeforeSetKey);
    local.remove(warmupKey);
    local.remove(warmupHiddenKey);
    local.remove(pickedKey);
  };

  const onFinish = () => {
    setLeaving(false);
    clearLocal();
    finish.mutate({ id: workout.id, finishedAt: new Date().toISOString() });
  };

  const onDiscard = () =>
    discard.mutateAsync(workout.id).then(() => {
      clearLocal();
      router.replace(ROUTES.TODAY);
    });

  // Тренировка и таймеры идут дальше: вернуться можно с «Сегодня» или по живой полосе
  const onMinimize = () => {
    setLeaving(false);
    router.replace(ROUTES.TODAY);
  };

  const base = {
    workout,
    finishing,
    items,
    doneCount,
    unfinished,
    finishPending: finish.isPending,
    onFinish,
    onDiscard,
    leaving,
    openLeave: () => setLeaving(true),
    closeLeave: () => setLeaving(false),
    onMinimize,
    stamp,
    editing,
    setEditing,
  };

  if (!item) return { ...base, active: null };

  const preview = items.find((e) => e.id === previewId) ?? null;
  // Дорожка суперсета одна, а упражнений в ней несколько: в шторке нужны все
  const previewMembers = preview?.superset != null ? items.filter((e) => e.superset === preview.superset) : [];
  const superset = supersetRound(items, item);
  const block = superset?.members ?? [item];
  const labels = superset ? supersetLabels(superset.members) : [];
  const labelOf = (id: number) => labels[block.findIndex((e) => e.id === id)];
  const entryItem = block.find((e) => e.id === entryFor) ?? item;
  const setNumber = entryItem.sets.length + 1;
  const focusTitle = superset ? `${labelOf(entryItem.id)} · ${entryItem.name}` : entryItem.name;
  const inRound = superset !== null && roundActive && superset.round.length > 1 && stopwatch.running;
  const restRunning = settings.showRestTimer && timer.status !== 'idle';
  const restOpen = restRunning && !restHidden;
  // Что-то идёт поверх экрана упражнения; когда ничего — сверху живая полоса
  const focusOpen = Boolean(warmupMinutes && !warmupHidden) || inRound || stopwatch.running || restOpen;

  const lastIndex = items.indexOf(block.at(-1)!);
  const others = items.filter((e) => !block.includes(e) && !e.done);
  const nextId = (others.find((e) => items.indexOf(e) > lastIndex) ?? others[0])?.id;
  const nextMode: NextMode | null = others.length
    ? block.some((e) => e.sets.length)
      ? 'next'
      : 'skip'
    : doneCount
      ? 'finish'
      : null;

  const forward = allDone ? 'finish' : nextMode;
  const planDone = superset ? superset.done : item.plannedSets > 0 && item.sets.length >= item.plannedSets;

  const endWarmup = () => {
    if (!warmupMinutes) return;
    local.set(warmupKey, '1');
    local.remove(warmupHiddenKey);
    setWarmupEnded(true);
    warmupTimer.stop();
    warmupFinish.mutate(workout.id);
  };

  const onNext = () => {
    if (forward === 'finish') void onFinish();
    else if (nextId) setPickedId(nextId);
  };

  const startRest = (seconds: number) => {
    setRestHidden(false);
    timer.start(seconds);
  };

  const restAfterSet = () => {
    if (settings.showRestTimer && settings.restAutoStart) startRest(settings.restSeconds);
  };

  const restAfterManual = (timed: boolean) => {
    if (!timed && timer.status === 'idle') restAfterSet();
  };

  const backToSet = () => {
    if (!stopwatch.paused) return;
    timer.stop();
    stopwatch.resume();
  };

  const finishSuperset = (letter: string) => {
    haptic.success();
    flashStamp(`Суперсет ${letter} готов`);
    if (nextId) setPickedId(nextId);
  };

  const startSet = () => {
    endWarmup();
    writeTimer(restBeforeSetKey, timer.snapshot);
    timer.stop();
    if (superset) {
      const [first, second] = superset.round;
      if (!first) return;
      if (second) setRoundActive(true);
      else setEntryFor(first.id);
    }
    stopwatch.start();
  };

  const finishRound = () => {
    if (!superset) return;
    haptic.success();
    stopwatch.pause();
    restAfterSet();
    setBurstKey((k) => k + 1);
    flashStamp(`Круг ${superset.number} ✓`);
    setTimeout(() => setRoundOpen(true), 550);
  };

  const finishSet = () => {
    stopwatch.pause();
    restAfterSet();
    setEntryOpen(true);
  };

  const setTiming = (): SetTiming => {
    if (!stopwatch.running) return { doneAt: new Date().toISOString() };
    const restBefore = readTimer(restBeforeSetKey);
    return {
      doneAt: new Date(stopwatch.pausedAt ?? Date.now()).toISOString(),
      workSeconds: stopwatch.elapsedNow(),
      restTargetSeconds: restBefore.status === 'idle' ? undefined : restBefore.total,
    };
  };

  // Подход запущен по ошибке: всё как до старта, отдых идёт дальше с тем же концом — его время не останавливалось
  const cancelSet = () => {
    stopwatch.stop();
    setRoundActive(false);
    setEntryFor(null);
    timer.restore(readTimer(restBeforeSetKey));
    local.remove(restBeforeSetKey);
  };

  const onRoundSaved = (addedIds: number[]) => {
    setRoundOpen(false);
    const timed = stopwatch.running;
    stopwatch.stop();
    local.remove(restBeforeSetKey);
    setRoundActive(false);
    restAfterManual(timed);
    if (superset && supersetDoneWith(superset.members, addedIds)) finishSuperset(superset.letter);
  };

  const onSaved = () => {
    setEntryOpen(false);
    const timed = stopwatch.running;
    stopwatch.stop();
    local.remove(restBeforeSetKey);
    setEntryFor(null);
    restAfterManual(timed);
    if (superset && supersetDoneWith(superset.members, [entryItem.id])) finishSuperset(superset.letter);
  };

  const closeEntry = () => {
    setEntryOpen(false);
    backToSet();
  };

  const closeRound = () => {
    setRoundOpen(false);
    backToSet();
  };

  // «Назад» сначала закрывает то, что открыто поверх (шторки gorhom сами её не слушают), и только потом
  // спрашивает про уход
  const onBack = () => {
    if (leaving) setLeaving(false);
    else if (editing) setEditing(null);
    else if (entryOpen) closeEntry();
    else if (roundOpen) closeRound();
    else if (preview) setPreviewId(null);
    else setLeaving(true);
  };

  return {
    ...base,
    active: {
      onBack,
      item,
      block,
      superset,
      entryItem,
      setNumber,
      focusTitle,
      preview,
      previewMembers,
      forward,
      planDone,
      timer,
      stopwatch,
      warmupTimer,
      warmupMinutes,
      warmupHidden,
      restHidden,
      restRunning,
      restOpen,
      focusOpen,
      inRound,
      burstKey,
      entryOpen,
      roundOpen,
      setTiming,
      startSet,
      finishSet,
      finishRound,
      cancelSet,
      onNext,
      onSaved,
      onRoundSaved,
      pickLane: (id: number) => {
        if (!block.some((e) => e.id === id)) setPreviewId(id);
      },
      closePreview: () => setPreviewId(null),
      goToPreview: () => {
        if (!preview) return;
        setPickedId(preview.id);
        setPreviewId(null);
      },
      addSet: () => {
        endWarmup();
        setEntryOpen(true);
      },
      addSetFor: (member: WorkoutItem) => {
        endWarmup();
        setEntryFor(member.id);
        setEntryOpen(true);
      },
      recordRound: () => {
        endWarmup();
        setRoundOpen(true);
      },
      closeEntry,
      closeRound,
      pickEntryItem: () => setPickedId(entryItem.id),
      restNow: () => startRest(settings.restSeconds),
      openRest: () => setRestHidden(false),
      hideRest: () => setRestHidden(true),
      nextFromRest: () => {
        setRestHidden(true);
        onNext();
      },
      openWarmup: () => setWarmupHidden(false),
      hideWarmup: () => setWarmupHidden(true),
      returnToFocus: () => {
        if (restRunning) setRestHidden(false);
        else if (warmupMinutes) setWarmupHidden(false);
      },
      targetReached: () => timerEndSignal(settings),
    },
  };
};

export type WorkoutFlow = ReturnType<typeof useWorkoutFlow>;
export type ActiveWorkout = NonNullable<WorkoutFlow['active']>;
