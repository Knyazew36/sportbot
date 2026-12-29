import { useEffect, useState } from 'react';

/**
 * Текущее время, пока что-то идёт: раз в 250 мс перерисовывает вызвавший компонент.
 * since — момент последней смены отсчёта: до первого тика считаем от него, а не от старого значения
 */
export const useTick = (active: boolean, since: number) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [active]);

  return Math.max(now, since);
};
