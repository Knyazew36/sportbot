import { useState } from 'react';

import { type Fast, type Fasting, fastingNow } from '@sportbot/api/entities/fasting';

import { useNow } from '@/shared/lib/hooks/use-now';
import { useFinishFast, useStartFast, useUpdateFast } from '@/shared/local/entities/fasting';

/** Что уточняем временем: начало нового голодания, конец идущего или начало идущего */
export type MomentKind = 'start' | 'finish' | 'restart';

// Состояние экрана голодания: что идёт сейчас, какая шторка открыта, действия таймера.
// Таймер считается от времени старта записи, а не тиками — свёрнутое приложение его не сбивает
export const useFastingFlow = (data: Fasting) => {
  const now = useNow();
  const start = useStartFast();
  const finish = useFinishFast();
  const update = useUpdateFast();

  // Вид шторки живёт и после закрытия, чтобы она не опустела на анимации
  const [momentKind, setMomentKind] = useState<MomentKind>('start');
  const [momentOpen, setMomentOpen] = useState(false);
  const [edited, setEdited] = useState<Fast | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  // Номер открытия — ключ формы в шторке: каждое открытие начинается со свежих значений,
  // а не с того, что осталось от прошлого раза
  const [opened, setOpened] = useState(0);

  const state = fastingNow(data.settings, data.fasts, now);
  const active = state.phase === 'fasting' ? state.fast : null;

  const submitMoment = (at: string): Promise<unknown> => {
    if (momentKind === 'start') return start.mutateAsync(at);
    if (!active) return Promise.resolve();
    return momentKind === 'finish'
      ? finish.mutateAsync({ id: active.id, endedAt: at })
      : update.mutateAsync({ id: active.id, startedAt: at, endedAt: null });
  };

  return {
    now,
    state,
    pending: start.isPending || finish.isPending || update.isPending,
    opened,

    startNow: () => start.mutate(undefined),
    /** Окно закрылось по расписанию, а таймер включили позже — стартуем задним числом */
    startAt: (at: number) => start.mutate(new Date(at).toISOString()),
    finishNow: (): Promise<unknown> => (active ? finish.mutateAsync({ id: active.id }) : Promise.resolve()),

    moment: { kind: momentKind, open: momentOpen, active },
    openMoment: (kind: MomentKind) => {
      setMomentKind(kind);
      setOpened((n) => n + 1);
      setMomentOpen(true);
    },
    setMomentOpen,
    submitMoment: (at: string) => submitMoment(at).then(() => setMomentOpen(false)),

    edit: { fast: edited, open: editOpen },
    openEdit: (fast: Fast) => {
      setEdited(fast);
      setOpened((n) => n + 1);
      setEditOpen(true);
    },
    setEditOpen,
  };
};

export type FastingFlow = ReturnType<typeof useFastingFlow>;
