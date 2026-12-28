import { activeFast, type Fasting, protocolLabel, toDayMinutes } from '@sportbot/api/entities/fasting';

/**
 * Что виджет знает о голодании. Готовых строк нет: состояние меняется и без приложения (цель взята,
 * окно еды закрылось), поэтому тексты виджет считает сам по текущему времени — FastingWidgetView.kt модуля
 */
export type FastingWidgetSnapshot = {
  enabled: boolean;
  /** Когда закрывается окно еды, минуты суток */
  fastStartMinutes: number;
  fastMinutes: number;
  /** «16:8» или длина своего режима */
  protocol: string;
  running: { startedAt: number; targetMinutes: number } | null;
  /** Когда поел в последний раз, мс: после этого до следующего старта виджет не зовёт начинать */
  lastEndedAt: number | null;
};

export const fastingWidgetSnapshot = ({ settings, fasts }: Fasting): FastingWidgetSnapshot => {
  const running = activeFast(fasts);
  const ended = fasts.flatMap((f) => (f.endedAt ? [Date.parse(f.endedAt)] : []));
  return {
    enabled: settings.enabled,
    fastStartMinutes: toDayMinutes(settings.fastStart),
    fastMinutes: settings.fastMinutes,
    protocol: protocolLabel(settings.fastMinutes),
    running: running ? { startedAt: Date.parse(running.startedAt), targetMinutes: running.targetMinutes } : null,
    lastEndedAt: ended.length ? Math.max(...ended) : null,
  };
};
