import type { ComponentProps } from 'react';

import { type DeadlineTimer, useTimerClock } from '@/shared/lib/hooks/use-deadline-timer';

import { TimedKey } from './TimedKey';

type RunningKeyProps = Omit<ComponentProps<typeof TimedKey>, 'seconds'> & { timer: DeadlineTimer };

/** Клавиша свёрнутого отсчёта: тикает сама, экран тренировки под ней не перерисовывается */
export const RunningKey = ({ timer, ...props }: RunningKeyProps) => (
  <TimedKey {...props} seconds={useTimerClock(timer).left} />
);
