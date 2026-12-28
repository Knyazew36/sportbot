import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/** Текущее время, обновляется раз в intervalMs и при возврате в приложение: таймер не врёт после фона */
export const useNow = (intervalMs = 1000): number => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timer = setInterval(tick, intervalMs);
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') tick();
    });
    return () => {
      clearInterval(timer);
      appState.remove();
    };
  }, [intervalMs]);

  return now;
};
