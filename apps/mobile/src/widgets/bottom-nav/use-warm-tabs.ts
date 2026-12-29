import { useEffect, useState } from 'react';

import { NAV_ITEMS } from './nav';

/** Пауза перед первым разделом: сначала пусть отрисуется и оживёт «Сегодня» */
const START_DELAY_MS = 500;
/** Между разделами: чтобы постройка не слилась в один долгий затык JS-потока */
const STEP_DELAY_MS = 250;

/**
 * Разделы меню, которые пора построить. Растёт по одному в простое после старта: старт не ждёт все пять,
 * а к первому свайпу раздел уже готов, а не пустой фон
 */
export const useWarmTabs = (): ReadonlySet<string> => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (count >= NAV_ITEMS.length) return;
    let idle: number | undefined;
    const timer = setTimeout(
      () => {
        idle = requestIdleCallback(() => setCount((n) => n + 1), { timeout: 1000 });
      },
      count ? STEP_DELAY_MS : START_DELAY_MS,
    );
    return () => {
      clearTimeout(timer);
      if (idle !== undefined) cancelIdleCallback(idle);
    };
  }, [count]);

  return new Set(NAV_ITEMS.slice(0, count).map((item) => item.name));
};
